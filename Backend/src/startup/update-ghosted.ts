import { dal } from "../utils/dal";


export async function updatedGhostedApplications(): Promise<void> {

    const sql = `UPDATE applications
    SET status = 'ghosted'
    WHERE status = 'applied'
    AND applied_at < NOW() - INTERVAL 21 DAY`;
    await dal.execute(sql);

}