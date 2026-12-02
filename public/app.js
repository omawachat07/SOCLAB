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

            if (targetTab === 'ml-engine') {
                loadMlEngineDetails();
            }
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
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.json();
                updateAnomalyGauge(data);
            } catch (err) {
                console.error("Evaluation error:", err);
                const verdict = document.getElementById('anomaly-verdict');
                if (verdict) {
                    verdict.innerText = "API Error - Check Console";
                    verdict.style.color = "#ff9100";
                }
            }
        });
    }

    function updateAnomalyGauge(data) {
        const scoreVal = document.getElementById('anomaly-score-val');
        const verdict = document.getElementById('anomaly-verdict');
        const circle = document.getElementById('gauge-circle');
        const breakdown = document.getElementById('model-breakdown');

        if (scoreVal && verdict && circle) {
            const score = typeof data.anomaly_score === 'number' ? data.anomaly_score : 0.0;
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

        if (breakdown && data) {
            const iso = typeof data.isolation_forest_score === 'number' ? data.isolation_forest_score.toFixed(3) : '0.000';
            const svm = typeof data.one_class_svm_score === 'number' ? data.one_class_svm_score.toFixed(3) : '0.000';
            const ae = typeof data.autoencoder_reconstruction_error === 'number' ? data.autoencoder_reconstruction_error.toFixed(3) : '0.000';
            breakdown.innerHTML = `
                <div class="model-row"><span>Isolation Forest Score</span><span>${iso}</span></div>
                <div class="model-row"><span>One-Class SVM Score</span><span>${svm}</span></div>
                <div class="model-row"><span>Autoencoder Reconstruction Error</span><span>${ae}</span></div>
            `;
        }
    }

    // Load ML Engine Architecture & Features
    async function loadMlEngineDetails() {
        const tagsContainer = document.getElementById('feature-tags-list');
        const archContainer = document.getElementById('architecture-details');
        if (!tagsContainer || !archContainer) return;

        try {
            const [featRes, modelRes] = await Promise.all([
                fetch('/features'),
                fetch('/model')
            ]);
            if (featRes.ok) {
                const featData = await featRes.json();
                const list = featData.extracted_features || [];
                tagsContainer.innerHTML = list.map(f => `<span class="feature-tag">${f}</span>`).join('');
            }
            if (modelRes.ok) {
                const modelData = await modelRes.json();
                const models = modelData.active_models || [];
                archContainer.innerHTML = `<div class="arch-grid">` + models.map(m => `
                    <div class="arch-card">
                        <h4>${m.name}</h4>
                        <p>Type: ${m.type}</p>
                        <p>Scaler: ${modelData.scaler || 'StandardScaler'}</p>
                    </div>
                `).join('') + `</div>`;
            }
        } catch (err) {
            console.warn('Could not load ML engine metadata:', err);
        }
    }

    // Health Check Button
    const btnHealth = document.getElementById('btn-health-check');
    if (btnHealth) {
        btnHealth.addEventListener('click', async () => {
            try {
                const res = await fetch('/health');
                const data = await res.json();
                alert(`System Status: ${data.status.toUpperCase()}\nService: ${data.service}\nModels: ${(data.models_loaded || []).join(', ')}`);
            } catch (err) {
                alert(`Health check failed: ${err.message}`);
            }
        });
    }

    // Retrain Models Button
    const btnRetrain = document.getElementById('btn-retrain');
    if (btnRetrain) {
        btnRetrain.addEventListener('click', async () => {
            try {
                const res = await fetch('/train', { method: 'POST' });
                const data = await res.json();
                alert(data.message || 'Model retraining initiated.');
            } catch (err) {
                alert(`Retrain request failed: ${err.message}`);
            }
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
