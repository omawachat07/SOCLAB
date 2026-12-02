document.addEventListener('DOMContentLoaded', () => {
    const FloatingUIDOM = window.FloatingUIDOM || null;

    const PRESETS = {
        powershell: {
            user: 'admin_user',
            cmd: 'powershell.exe -enc SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQ...=',
            ip: '185.220.101.5',
            port: 4444,
            login_frequency: 12.0,
            failed_logins: 4.0,
            bytes_out: 45000.0
        },
        mimikatz: {
            user: 'svc_backup',
            cmd: 'mimikatz.exe privilege::debug sekurlsa::logonpasswords exit',
            ip: '198.51.100.42',
            port: 8443,
            login_frequency: 9.0,
            failed_logins: 6.0,
            bytes_out: 38000.0,
            process_name: 'mimikatz.exe'
        },
        benign: {
            user: 'alice_secops',
            cmd: 'cmd.exe /c dir',
            ip: '192.168.1.50',
            port: 443,
            login_frequency: 2.0,
            failed_logins: 0.0,
            bytes_out: 1200.0,
            process_name: 'cmd.exe'
        }
    };

    const ATTACK_PAYLOADS = {
        T1059: {
            label: 'T1059.001 - Encoded PowerShell',
            payload: PRESETS.powershell
        },
        T1003: {
            label: 'T1003.001 - LSASS Credential Dumping',
            payload: PRESETS.mimikatz
        },
        T1021: {
            label: 'T1021.002 - SMB Admin Share Lateral Movement',
            payload: {
                user: 'ops_admin',
                cmd: 'psexec.exe \\\\10.0.2.15 -s cmd.exe /c whoami',
                ip: '10.0.2.15',
                port: 445,
                login_frequency: 8.0,
                failed_logins: 5.0,
                bytes_out: 32000.0,
                process_name: 'psexec.exe'
            }
        },
        T1047: {
            label: 'T1047 - WMI Remote Process Call',
            payload: {
                user: 'domain_admin',
                cmd: 'wmic.exe /node:10.0.2.20 process call create "powershell.exe -enc SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQ="',
                ip: '10.0.2.20',
                port: 135,
                login_frequency: 6.0,
                failed_logins: 3.0,
                bytes_out: 29000.0,
                process_name: 'wmic.exe'
            }
        }
    };

    let currentExtraFields = {
        login_frequency: PRESETS.powershell.login_frequency,
        failed_logins: PRESETS.powershell.failed_logins,
        bytes_out: PRESETS.powershell.bytes_out
    };

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function showToast(message, isError = false) {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const toast = document.createElement('div');
        toast.className = `toast ${isError ? 'toast-error' : ''}`;
        toast.innerHTML = `<span>${escapeHtml(message)}</span><button type="button" class="toast-close" aria-label="Dismiss">&times;</button>`;
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => toast.remove());
        container.innerHTML = '';
        container.appendChild(toast);
        setTimeout(() => {
            if (toast.isConnected) toast.remove();
        }, 6500);
    }

    // ------------------------------------------------------------------
    // 1. Navigation Tabs
    // ------------------------------------------------------------------
    const navItems = document.querySelectorAll('.nav-menu .nav-item[data-tab]');
    const tabContents = document.querySelectorAll('.tab-content');

    function activateTab(targetTab) {
        navItems.forEach(nav => {
            const isMatch = nav.getAttribute('data-tab') === targetTab;
            nav.classList.toggle('active', isMatch);
            nav.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });
        tabContents.forEach(tab => {
            tab.classList.toggle('active', tab.id === `tab-${targetTab}`);
        });
        closePopover();
        if (targetTab === 'ml-engine') {
            loadMlEngineDetails();
        }
    }

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            activateTab(item.getAttribute('data-tab'));
        });
    });

    // ------------------------------------------------------------------
    // 2. Floating UI Tooltips & MITRE ATT&CK Popovers
    // ------------------------------------------------------------------
    const tooltipEl = document.getElementById('floating-tooltip');
    const popoverEl = document.getElementById('floating-popover');
    const popoverContent = document.getElementById('popover-content');
    const popoverArrow = document.getElementById('popover-arrow');
    let activeTooltipTarget = null;
    let activePopoverTarget = null;

    async function showTooltip(target) {
        if (!tooltipEl || !FloatingUIDOM) return;
        const text = target.getAttribute('data-tooltip');
        if (!text) return;
        activeTooltipTarget = target;
        tooltipEl.textContent = text;
        tooltipEl.setAttribute('aria-hidden', 'false');

        const { x, y } = await FloatingUIDOM.computePosition(target, tooltipEl, {
            placement: 'top',
            middleware: [
                FloatingUIDOM.offset(8),
                FloatingUIDOM.flip(),
                FloatingUIDOM.shift({ padding: 10 })
            ]
        });

        if (activeTooltipTarget !== target) return;
        Object.assign(tooltipEl.style, {
            transform: `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`
        });
        tooltipEl.classList.add('visible');
    }

    function hideTooltip() {
        activeTooltipTarget = null;
        if (!tooltipEl) return;
        tooltipEl.classList.remove('visible');
        tooltipEl.setAttribute('aria-hidden', 'true');
    }

    document.addEventListener('pointerover', (e) => {
        const target = e.target.closest('[data-tooltip]');
        if (target && target !== activeTooltipTarget) {
            showTooltip(target);
        }
    });

    document.addEventListener('pointerout', (e) => {
        if (!activeTooltipTarget) return;
        const next = e.relatedTarget;
        if (!next || !activeTooltipTarget.contains(next)) {
            hideTooltip();
        }
    });

    document.addEventListener('focusin', (e) => {
        const target = e.target.closest('[data-tooltip]');
        if (target) showTooltip(target);
    });

    document.addEventListener('focusout', () => {
        hideTooltip();
    });

    function closePopover() {
        activePopoverTarget = null;
        if (!popoverEl) return;
        popoverEl.classList.remove('visible');
        popoverEl.setAttribute('aria-hidden', 'true');
    }

    async function openMitrePopover(cell) {
        if (!popoverEl || !popoverContent) return;
        if (activePopoverTarget === cell && popoverEl.classList.contains('visible')) {
            closePopover();
            return;
        }
        activePopoverTarget = cell;

        const tech = cell.getAttribute('data-mitre-tech') || 'Technique';
        const tactic = cell.getAttribute('data-mitre-tactic') || 'MITRE ATT&CK';
        const spl = cell.getAttribute('data-mitre-spl') || '';
        const cmd = cell.getAttribute('data-mitre-cmd') || '';

        popoverContent.innerHTML = `
            <div class="popover-head">
                <span class="popover-title">${escapeHtml(tech)}</span>
                <span class="pill pill-emerald">${escapeHtml(tactic)}</span>
            </div>
            <div style="font-size:0.76rem;color:var(--ink-muted);">Splunk Correlation Query</div>
            <div class="popover-spl">${escapeHtml(spl)}</div>
            <div class="popover-actions">
                <button type="button" class="btn btn-secondary" id="pop-close-btn">Close</button>
                <button type="button" class="btn btn-primary" id="pop-sim-btn">Simulate in Evaluator</button>
            </div>
        `;

        popoverEl.classList.add('visible');
        popoverEl.setAttribute('aria-hidden', 'false');

        if (FloatingUIDOM) {
            const middleware = [
                FloatingUIDOM.offset(10),
                FloatingUIDOM.flip(),
                FloatingUIDOM.shift({ padding: 12 })
            ];
            if (popoverArrow) {
                middleware.push(FloatingUIDOM.arrow({ element: popoverArrow }));
            }

            const { x, y, placement, middlewareData } = await FloatingUIDOM.computePosition(cell, popoverEl, {
                placement: 'top',
                middleware
            });

            Object.assign(popoverEl.style, {
                transform: `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`
            });

            if (popoverArrow && middlewareData.arrow) {
                const { x: arrowX, y: arrowY } = middlewareData.arrow;
                const staticSide = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' }[placement.split('-')[0]];
                Object.assign(popoverArrow.style, {
                    left: arrowX != null ? `${arrowX}px` : '',
                    top: arrowY != null ? `${arrowY}px` : '',
                    right: '',
                    bottom: '',
                    [staticSide]: '-6px'
                });
            }
        }

        const closeBtn = document.getElementById('pop-close-btn');
        const simBtn = document.getElementById('pop-sim-btn');
        if (closeBtn) closeBtn.addEventListener('click', closePopover);
        if (simBtn) {
            simBtn.addEventListener('click', () => {
                closePopover();
                activateTab('overview');
                document.getElementById('sim-user').value = 'admin_user';
                document.getElementById('sim-cmd').value = cmd;
                document.getElementById('sim-ip').value = '185.220.101.5';
                document.getElementById('sim-port').value = '4444';
                currentExtraFields = { login_frequency: 12.0, failed_logins: 4.0, bytes_out: 45000.0 };
                evaluateCurrentForm();
            });
        }
    }

    document.querySelectorAll('[data-mitre-tech]').forEach(cell => {
        cell.addEventListener('click', (e) => {
            e.stopPropagation();
            openMitrePopover(cell);
        });
        cell.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openMitrePopover(cell);
            }
        });
    });

    document.addEventListener('click', (e) => {
        if (popoverEl && popoverEl.classList.contains('visible') && !popoverEl.contains(e.target) && !e.target.closest('[data-mitre-tech]')) {
            closePopover();
        }
    });

    // ------------------------------------------------------------------
    // 3. Real-Time Security Event Evaluator & Presets
    // ------------------------------------------------------------------
    const simForm = document.getElementById('simulator-form');
    const presetChips = document.querySelectorAll('.preset-chip');

    presetChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const key = chip.getAttribute('data-preset');
            const preset = PRESETS[key];
            if (!preset) return;

            presetChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');

            document.getElementById('sim-user').value = preset.user;
            document.getElementById('sim-cmd').value = preset.cmd;
            document.getElementById('sim-ip').value = preset.ip;
            document.getElementById('sim-port').value = preset.port;
            currentExtraFields = {
                login_frequency: preset.login_frequency,
                failed_logins: preset.failed_logins,
                bytes_out: preset.bytes_out,
                ...(preset.process_name ? { process_name: preset.process_name } : {})
            };
            evaluateCurrentForm();
        });
    });

    async function evaluateCurrentForm() {
        const submitBtn = document.getElementById('btn-evaluate-submit');
        const latencyPill = document.getElementById('gauge-latency-pill');
        const payload = {
            user: document.getElementById('sim-user').value,
            command_line: document.getElementById('sim-cmd').value,
            dest_ip: document.getElementById('sim-ip').value,
            dest_port: parseFloat(document.getElementById('sim-port').value) || 80,
            ...currentExtraFields
        };

        if (submitBtn) submitBtn.disabled = true;
        if (latencyPill) latencyPill.textContent = 'SCORING...';
        const t0 = performance.now();

        try {
            const res = await fetch('/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            const ms = Math.round(performance.now() - t0);
            if (latencyPill) latencyPill.textContent = `${ms} ms`;
            updateAnomalyGauge(data);
        } catch (err) {
            console.error('Evaluation error:', err);
            if (latencyPill) latencyPill.textContent = 'ERROR';
            showToast(`Evaluation error: ${err.message}`, true);
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    }

    if (simForm) {
        simForm.addEventListener('submit', (e) => {
            e.preventDefault();
            evaluateCurrentForm();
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
                verdict.innerText = 'MALICIOUS ANOMALY DETECTED';
                verdict.style.color = '#ef4444';
                circle.style.borderColor = '#ef4444';
                circle.style.boxShadow = '0 0 28px -8px rgba(239, 68, 68, 0.6)';
                scoreVal.style.color = '#ef4444';
            } else {
                verdict.innerText = 'NORMAL BASELINE ACTIVITY';
                verdict.style.color = '#00d992';
                circle.style.borderColor = '#00d992';
                circle.style.boxShadow = '0 0 28px -8px rgba(0, 217, 146, 0.45)';
                scoreVal.style.color = '#00d992';
            }
        }

        if (breakdown && data) {
            const iso = typeof data.isolation_forest_score === 'number' ? data.isolation_forest_score.toFixed(3) : '0.000';
            const svm = typeof data.one_class_svm_score === 'number' ? data.one_class_svm_score.toFixed(3) : '0.000';
            const ae = typeof data.autoencoder_reconstruction_error === 'number' ? data.autoencoder_reconstruction_error.toFixed(3) : '0.000';
            breakdown.innerHTML = `
                <div class="model-row"><span>Isolation Forest</span><span class="mono tabular">${iso}</span></div>
                <div class="model-row"><span>One-Class SVM</span><span class="mono tabular">${svm}</span></div>
                <div class="model-row"><span>Autoencoder MSE</span><span class="mono tabular">${ae}</span></div>
            `;
        }
    }

    // ------------------------------------------------------------------
    // 4. AI Detection Engine Tab (/features & /model)
    // ------------------------------------------------------------------
    let mlEngineLoaded = false;
    async function loadMlEngineDetails() {
        const tagsContainer = document.getElementById('feature-tags-list');
        const archContainer = document.getElementById('architecture-details');
        if (!tagsContainer || !archContainer || mlEngineLoaded) return;

        try {
            const [featRes, modelRes] = await Promise.all([
                fetch('/features'),
                fetch('/model')
            ]);
            if (featRes.ok) {
                const featData = await featRes.json();
                const list = featData.extracted_features || [];
                tagsContainer.innerHTML = list.map(f =>
                    `<span class="feature-tag" data-tooltip="Behavioral feature extracted by FeatureExtractor pipeline">${escapeHtml(f)}</span>`
                ).join('');
            }
            if (modelRes.ok) {
                const modelData = await modelRes.json();
                const models = modelData.active_models || [];
                archContainer.innerHTML = `<div class="arch-grid">${models.map(m => `
                    <div class="arch-card">
                        <h4>${escapeHtml(m.name)}</h4>
                        <p>Type: ${escapeHtml(m.type)}</p>
                        <p class="mono">Scaler: ${escapeHtml(modelData.scaler || 'StandardScaler')}</p>
                    </div>
                `).join('')}</div>`;
            }
            mlEngineLoaded = true;
        } catch (err) {
            console.warn('Could not load ML engine metadata:', err);
        }
    }

    // ------------------------------------------------------------------
    // 5. Header Actions (/health, /train, /results)
    // ------------------------------------------------------------------
    const btnHealth = document.getElementById('btn-health-check');
    if (btnHealth) {
        btnHealth.addEventListener('click', async () => {
            btnHealth.disabled = true;
            try {
                const res = await fetch('/health');
                const data = await res.json();
                showToast(`System ${String(data.status).toUpperCase()} · ${data.service} · Models: ${(data.models_loaded || []).join(', ')}`);
            } catch (err) {
                showToast(`Health check failed: ${err.message}`, true);
            } finally {
                btnHealth.disabled = false;
            }
        });
    }

    const btnRetrain = document.getElementById('btn-retrain');
    if (btnRetrain) {
        btnRetrain.addEventListener('click', async () => {
            btnRetrain.disabled = true;
            try {
                const res = await fetch('/train', { method: 'POST' });
                const data = await res.json();
                showToast(data.message || 'Model retraining initiated in background.');
            } catch (err) {
                showToast(`Retrain request failed: ${err.message}`, true);
            } finally {
                btnRetrain.disabled = false;
            }
        });
    }

    // ------------------------------------------------------------------
    // 6. Atomic Red Team Launchpad (Live POST /predict Execution)
    // ------------------------------------------------------------------
    const attackBtns = document.querySelectorAll('.btn-trigger-attack');
    const attackConsole = document.getElementById('attack-console');

    attackBtns.forEach(btn => {
        btn.addEventListener('click', async () => {
            const tech = btn.getAttribute('data-technique');
            const config = ATTACK_PAYLOADS[tech];
            if (!attackConsole || !config) return;

            btn.disabled = true;
            attackConsole.innerText = `[+] Dispatching Atomic Red Team payload: ${config.label}\n[+] Target endpoint: ${config.payload.ip}:${config.payload.port}\n[+] Querying FastAPI ML Anomaly Engine (/predict)...`;

            try {
                const res = await fetch('/predict', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        user: config.payload.user,
                        command_line: config.payload.cmd,
                        dest_ip: config.payload.ip,
                        dest_port: config.payload.port,
                        login_frequency: config.payload.login_frequency,
                        failed_logins: config.payload.failed_logins,
                        bytes_out: config.payload.bytes_out,
                        process_name: config.payload.process_name || 'powershell.exe'
                    })
                });
                const data = await res.json();
                attackConsole.innerText =
                    `[+] Executed: ${config.label}\n` +
                    `[+] Telemetry Command: ${config.payload.cmd}\n` +
                    `[+] Ensemble Anomaly Score: ${Number(data.anomaly_score || 0).toFixed(3)} (Threshold: 0.700)\n` +
                    `[+] Models: IsolationForest=${data.isolation_forest_score}, OneClassSVM=${data.one_class_svm_score}, Autoencoder=${data.autoencoder_reconstruction_error}\n` +
                    `[+] STATUS: ${data.is_anomaly ? 'CRITICAL ANOMALY DETECTED — ALERT TRIGGERED' : 'OBSERVED BASELINE'}`;
            } catch (err) {
                attackConsole.innerText = `[!] Telemetry dispatch failed: ${err.message}`;
            } finally {
                btn.disabled = false;
            }
        });
    });

    // ------------------------------------------------------------------
    // 7. Initial Live Hydration (Non-blocking)
    // ------------------------------------------------------------------
    fetch('/results')
        .then(r => r.ok ? r.json() : null)
        .then(res => {
            if (!res) return;
            const prec = document.getElementById('val-precision');
            const f1Sub = document.getElementById('val-f1-sub');
            if (prec && typeof res.ml_anomaly_accuracy === 'number') {
                prec.textContent = `${(res.ml_anomaly_accuracy * 100).toFixed(1)}%`;
            }
            if (f1Sub && typeof res.f1_score_ml === 'number') {
                f1Sub.textContent = `F1 Score: ${res.f1_score_ml.toFixed(2)} · MTTD ${res.mean_time_to_detect_seconds}s`;
            }
        })
        .catch(() => {});

    // Run initial evaluation of pre-filled PowerShell event so the gauge is immediately live
    evaluateCurrentForm();
});
