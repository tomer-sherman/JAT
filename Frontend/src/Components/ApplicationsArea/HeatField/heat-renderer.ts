export const maxSpots = 32;

// x and y are 0-1 inside the warm area of the field.
export type Spot = { x: number; y: number; heat: number; size: number };
export type Pointer = { x: number; y: number; heat: number };

const vertexSource = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }
`;

const fragmentSource = `
precision highp float;

uniform vec2 size;      // CSS pixels
uniform float ratio;    // device pixels per CSS pixel
uniform float seconds;
uniform vec4 spots[${maxSpots}];  // x, y, heat, radius
uniform vec3 pointer;   // x, y, heat

const float cell = 9.0;

vec3 thermal(float h) {
    vec3 c = mix(vec3(0.13, 0.10, 0.22), vec3(0.27, 0.32, 1.00), smoothstep(0.00, 0.22, h));
    c = mix(c, vec3(0.69, 0.20, 1.00), smoothstep(0.20, 0.42, h));
    c = mix(c, vec3(1.00, 0.18, 0.47), smoothstep(0.40, 0.62, h));
    c = mix(c, vec3(1.00, 0.48, 0.18), smoothstep(0.60, 0.82, h));
    return mix(c, vec3(1.00, 0.90, 0.45), smoothstep(0.80, 1.05, h));
}

float heatAt(vec2 p) {
    // Bend the space a little, so the spots look like drifting heat and not like circles:
    p += 16.0 * vec2(sin(p.y * 0.021 + seconds * 0.6), cos(p.x * 0.017 - seconds * 0.5));
    p += 8.0 * vec2(sin(p.y * 0.047 - seconds * 0.8), cos(p.x * 0.041 + seconds * 0.7));

    // The hottest spot decides, and its neighbors add a little. A plain sum would melt many
    // applications into one white-hot blob.
    float hottest = 0.0;
    float total = 0.0;
    for (int i = 0; i < ${maxSpots}; i++) {
        vec2 d = (p - spots[i].xy) / max(spots[i].w, 1.0);
        float heat = spots[i].z * exp(-dot(d, d));
        hottest = max(hottest, heat);
        total += heat;
    }
    float heat = hottest + 0.3 * (total - hottest);
    vec2 d = (p - pointer.xy) / 80.0;
    return heat + pointer.z * exp(-dot(d, d));
}

void main() {
    vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
    vec2 center = (floor(p / cell) + 0.5) * cell;

    float heat = heatAt(center);

    // Keep the text cold: the left side on wide screens, the header and the bottom on narrow ones.
    float cold = size.x > 760.0
        ? smoothstep(0.34, 0.60, center.x / size.x)
        : smoothstep(64.0, 110.0, center.y) * (1.0 - smoothstep(0.42, 0.66, center.y / size.y));
    heat *= mix(0.07, 1.0, cold);

    float radius = cell * mix(0.09, 0.44, smoothstep(0.0, 0.75, heat));
    float dot_ = 1.0 - smoothstep(radius - 0.6 / ratio, radius + 0.6 / ratio, distance(p, center));
    float fade = 1.0 - smoothstep(0.72, 1.0, center.y / size.y);

    float alpha = dot_ * fade;
    gl_FragColor = vec4(thermal(heat) * alpha, alpha);
}
`;

// Returns undefined when WebGL is not available.
export function createHeatRenderer(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return undefined;

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    gl.useProgram(program);

    // One triangle that covers the whole canvas:
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = { size: uniform("size"), ratio: uniform("ratio"), seconds: uniform("seconds"), spots: uniform("spots"), pointer: uniform("pointer") };
    const spotData = new Float32Array(maxSpots * 4);
    let width = 1;
    let height = 1;

    const resize = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uniforms.size, width, height);
        gl.uniform1f(uniforms.ratio, ratio);
    };

    const draw = (seconds: number, spots: Spot[], pointer: Pointer) => {
        // The warm area is the right side on wide screens and the top on narrow ones:
        const wide = width > 760;
        const area = wide
            ? { x: width * 0.56, y: height * 0.1, width: width * 0.4, height: height * 0.62 }
            : { x: width * 0.08, y: height * 0.27, width: width * 0.84, height: height * 0.2 };
        const crowding = Math.sqrt(Math.max(1, spots.length / 6));
        const radius = (wide ? 118 : 68) / crowding;

        spotData.fill(0);
        spots.forEach((spot, i) => spotData.set([
            area.x + spot.x * area.width,
            area.y + spot.y * area.height,
            spot.heat,
            spot.size * radius
        ], i * 4));

        gl.uniform1f(uniforms.seconds, seconds);
        gl.uniform4fv(uniforms.spots, spotData);
        gl.uniform3f(uniforms.pointer, pointer.x, pointer.y, pointer.heat);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const dispose = () => {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
    };

    resize();
    return { resize, draw, dispose };
}
