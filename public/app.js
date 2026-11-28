document.addEventListener('DOMContentLoaded', () => {
    // Navigation Tab Switching
    const navItems = document.querySelectorAll('.nav-menu .nav-item[data-tab]');
    const tabContents = document.querySelectorAll('.tab-content');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetTab = item.getAttribute('data-tab');

            navItems.forEach(nav => nav.classList.remove('active'));
            tabContents.forEach(tab => tab.classList.remove('active'));

            item.classList.add('active');
            const activeContent = document.getElementById(`tab-${targetTab}`);
            if (activeContent) activeContent.classList.add('active');
        });
    });

    // Form Event Simulation
    const simForm = document.getElementById('simulator-form');
    if (simForm) {
        simForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                user: document.getElementById('sim-user').value,
                command_line: document.getElementById('sim-cmd').value,
                dest_ip: document.getElementById('sim-ip').value,
                dest_port: parseFloat(document.getElementById('sim-port').value) || 80,
                login_frequency: 12.0,
                failed_logins: 4.0,
                bytes_out: 45000.0
            };

            try {
                const res = await fetch('/predict', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                updateAnomalyGauge(data);
            } catch (err) {
                console.error("Evaluation error:", err);
            }
        });
    }

    function updateAnomalyGauge(data) {
        const scoreVal = document.getElementById('anomaly-score-val');
        const verdict = document.getElementById('anomaly-verdict');
        const circle = document.getElementById('gauge-circle');

        if (scoreVal && verdict && circle) {
            const score = data.anomaly_score || 0.0;
            scoreVal.innerText = score.toFixed(2);

            if (score >= 0.70) {
                verdict.innerText = "MALICIOUS ANOMALY DETECTED";
                verdict.style.color = "#ff1744";
                circle.style.borderColor = "#ff1744";
            } else {
                verdict.innerText = "Normal Activity";
                verdict.style.color = "#00e676";
                circle.style.borderColor = "#00e676";
            }
        }
    }

    // Health Check Button
    const btnHealth = document.getElementById('btn-health-check');
    if (btnHealth) {
        btnHealth.addEventListener('click', async () => {
            const res = await fetch('/health');
            const data = await res.json();
            alert(`System Status: ${data.status.toUpperCase()}\nService: ${data.service}`);
        });
    }

    // Retrain Models Button
    const btnRetrain = document.getElementById('btn-retrain');
    if (btnRetrain) {
        btnRetrain.addEventListener('click', async () => {
            const res = await fetch('/train', { method: 'POST' });
            const data = await res.json();
            alert(data.message);
        });
    }

    // Attack Launchpad Triggers
    const attackBtns = document.querySelectorAll('.btn-trigger-attack');
    const attackConsole = document.getElementById('attack-console');

    attackBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tech = btn.getAttribute('data-technique');
            if (attackConsole) {
                attackConsole.innerText = `[+] Executing Atomic Red Team attack payload for ${tech}...\n[+] Generated EventLog and Sysmon telemetry.\n[+] Event forwarded to Splunk & ML Pipeline.\n[+] STATUS: ALERT TRIGGERED`;
            }
        });
    });
});
