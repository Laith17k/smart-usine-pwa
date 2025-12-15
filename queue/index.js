console.log('[Queue] Worker Service starting...');
console.log('[Queue] Subscribed to: critical-alarms, daily-reports');

// Simulate job processing
setInterval(() => {
    const jobs = ['Send Alert Email', 'Archive Sensor Data', 'Generate Daily Report'];
    const job = jobs[Math.floor(Math.random() * jobs.length)];

    // 30% chance of a job arriving
    if (Math.random() > 0.7) {
        console.log(`[Job] Processing: ${job}...`);
        setTimeout(() => {
            console.log(`[Job] ✅ ${job} Completed.`);
        }, 500);
    }
}, 5000);
