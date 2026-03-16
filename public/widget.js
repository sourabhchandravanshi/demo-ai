(function() {
  // Config
  const scriptTag = document.currentScript || document.querySelector('script[src*="widget.js"]');
  if (!scriptTag) return;

  const apiKey = scriptTag.getAttribute('data-api-key') || '';
  const btnText = scriptTag.getAttribute('data-button-text') || 'Get AI Demo Now';
  const btnColor = scriptTag.getAttribute('data-button-color') || '#6366f1';
  
  // API URL logic: If script is hosted at localhost:3000, we explicitly use the port 3001 Node.js server. 
  // Otherwise, fallback to the origin of the script.
  const origin = new URL(scriptTag.src).origin;
  const baseUrl = origin.includes('3000') ? 'http://localhost:3001' : origin;

  // 1. Inject Styles
  const style = document.createElement('style');
  style.textContent = `
    .demo-exp-widget-btn {
      position: fixed;
      bottom: 24px;
      right: 24px;
      padding: 14px 24px;
      background-color: ${btnColor};
      color: white;
      border: none;
      border-radius: 50px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
      z-index: 999999;
      font-family: system-ui, -apple-system, sans-serif;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .demo-exp-widget-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 15px 30px -5px rgba(0, 0, 0, 0.4);
    }
    .demo-exp-widget-modal {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0,0,0,0.85);
      z-index: 1000000;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s ease;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .demo-exp-show {
      opacity: 1;
      pointer-events: all;
    }
    .demo-exp-close {
      position: absolute;
      top: 24px;
      right: 24px;
      background: rgba(255,255,255,0.1);
      border: none;
      color: white;
      font-size: 24px;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
    }
    .demo-exp-close:hover { background: rgba(255,255,255,0.2); }
    .demo-exp-iframe-container {
      width: 90%;
      max-width: 1200px;
      height: 80vh;
      background: #000;
      border-radius: 16px;
      overflow: hidden;
      position: relative;
      border: 1px solid rgba(255,255,255,0.1);
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);
    }
    .demo-exp-iframe {
      width: 100%;
      height: 100%;
      border: none;
    }
    .demo-exp-spinner {
      position: absolute;
      top: 50%; left: 50%;
      transform: translate(-50%, -50%);
      width: 40px; height: 40px;
      border: 4px solid rgba(255,255,255,0.1);
      border-top-color: ${btnColor};
      border-radius: 50%;
      animation: demo-exp-spin 1s linear infinite;
    }
    @keyframes demo-exp-spin { to { transform: translate(-50%, -50%) rotate(360deg); } }
    
    .demo-exp-end-ui {
      display: none;
      position: absolute;
      top: 0; left: 0; width: 100%; height: 100%;
      background: #030712;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      color: white;
      text-align: center;
      padding: 40px;
      z-index: 10;
    }
    .demo-exp-end-ui h2 { font-size: 28px; margin-bottom: 16px; font-weight: bold; }
    .demo-exp-end-ui p { font-size: 16px; color: #9ca3af; margin-bottom: 32px; max-width: 500px; line-height: 1.5; }
    .demo-exp-score-badge {
      display: inline-block;
      padding: 8px 16px;
      border-radius: 50px;
      font-weight: bold;
      margin-bottom: 24px;
      font-size: 14px;
    }
    .demo-exp-cta {
      padding: 14px 32px;
      background: ${btnColor};
      color: white;
      text-decoration: none;
      border-radius: 8px;
      font-weight: bold;
      font-size: 16px;
      transition: opacity 0.2s;
    }
    .demo-exp-cta:hover { opacity: 0.9; }
    
    .demo-exp-action-btn {
      position: absolute;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: #ef4444;
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      font-weight: bold;
      cursor: pointer;
      z-index: 5;
      font-size: 15px;
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
    }
    .demo-exp-action-btn:hover { background: #dc2626; }
  `;
  document.head.appendChild(style);

  // 2. Inject CTA Button
  const btn = document.createElement('button');
  btn.className = 'demo-exp-widget-btn';
  btn.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
    ${btnText}
  `;
  document.body.appendChild(btn);

  // 3. Inject Modal
  const modal = document.createElement('div');
  modal.className = 'demo-exp-widget-modal';
  modal.innerHTML = `
    <button class="demo-exp-close">✕</button>
    <div class="demo-exp-iframe-container">
      <div class="demo-exp-spinner"></div>
      <iframe class="demo-exp-iframe" allow="camera; microphone; fullscreen; display-capture;" style="display:none;"></iframe>
      <button class="demo-exp-action-btn" style="display:none;">End Demo</button>
      
      <div class="demo-exp-end-ui">
         <div class="demo-exp-score-badge" id="demo-exp-badge">Calculating Score...</div>
         <h2 id="demo-exp-title">Demo Completed</h2>
         <p id="demo-exp-desc">We're analyzing your demo session to determine the best next steps.</p>
         <a href="#" class="demo-exp-cta" id="demo-exp-link" style="display:none;">Continue</a>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  // DOM Elements
  const closeBtn = modal.querySelector('.demo-exp-close');
  const iframe = modal.querySelector('.demo-exp-iframe');
  const spinner = modal.querySelector('.demo-exp-spinner');
  const endBtn = modal.querySelector('.demo-exp-action-btn');
  const endUi = modal.querySelector('.demo-exp-end-ui');
  const badge = modal.querySelector('#demo-exp-badge');
  const title = modal.querySelector('#demo-exp-title');
  const desc = modal.querySelector('#demo-exp-desc');
  const ctaLink = modal.querySelector('#demo-exp-link');

  let activeConversationId = null;

  // Open Modal & Initialize Session
  btn.addEventListener('click', async () => {
    modal.classList.add('demo-exp-show');
    spinner.style.display = 'block';
    iframe.style.display = 'none';
    endBtn.style.display = 'none';
    endUi.style.display = 'none';
    iframe.src = '';
    title.innerText = "Analyzing Session...";
    desc.innerText = "Please wait while we score your demo interaction.";
    badge.style.display = 'none';
    ctaLink.style.display = 'none';

    try {
      const res = await fetch(`${baseUrl}/api/tavus/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: apiKey })
      });
      
      const data = await res.json();
      
      if (data.success && data.conversation_url) {
        activeConversationId = data.conversation_id;
        iframe.src = data.conversation_url;
        
        iframe.onload = () => {
          spinner.style.display = 'none';
          iframe.style.display = 'block';
          endBtn.style.display = 'block';
        };
      } else {
        throw new Error(data.error || 'Failed to start demo');
      }
    } catch (e) {
      alert("Error starting demo: " + e.message);
      modal.classList.remove('demo-exp-show');
    }
  });

  // End Action & Lead Scoring
  endBtn.addEventListener('click', async () => {
    if (!activeConversationId) return;
    
    endBtn.style.display = 'none';
    iframe.style.display = 'none';
    spinner.style.display = 'block';
    endUi.style.display = 'flex';

    try {
      const res = await fetch(`${baseUrl}/api/tavus/end`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation_id: activeConversationId })
      });
      
      const data = await res.json();
      spinner.style.display = 'none';
      
      if (data.success && data.lead_score) {
        const score = data.lead_score.score || 0;
        
        badge.style.display = 'inline-block';
        badge.innerText = `Score: ${score}/100`;
        badge.style.background = score >= 80 ? 'rgba(16, 185, 129, 0.2)' : score >= 50 ? 'rgba(245, 158, 11, 0.2)' : 'rgba(239, 68, 68, 0.2)';
        badge.style.color = score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
        
        if (score >= 80) {
           title.innerText = "You're a Perfect Fit!";
           desc.innerText = "Our AI determined that your use case is highly qualified. Let's get you on a quick technical deep dive with our engineering team.";
           ctaLink.innerText = "Book Your Meeting";
           ctaLink.href = "https://calendly.com/your-calendly-link"; 
        } else if (score >= 50) {
           title.innerText = "Great Potential";
           desc.innerText = "We're a good fit, but there's more to explore. We're sending some additional case studies to your email to help you evaluate.";
           ctaLink.innerText = "View Case Studies";
           ctaLink.href = "#";
        } else {
           title.innerText = "Thanks for taking the Demo!";
           desc.innerText = "Based on your discussion, our self-serve tier is likely the best place to start. Dive in below.";
           ctaLink.innerText = "View Pricing Plans";
           ctaLink.href = "/pricing";
        }
        ctaLink.style.display = 'inline-block';
      } else {
        title.innerText = "Demo Ended";
        desc.innerText = "Thank you for experiencing the demo exp interactive platform.";
      }
    } catch (e) {
       console.error("End Request Failed:", e);
       title.innerText = "Demo Ended";
       desc.innerText = "Thank you for trying demo exp.";
       spinner.style.display = 'none';
    }
  });

  // Close Modal
  closeBtn.addEventListener('click', () => {
    modal.classList.remove('demo-exp-show');
    iframe.src = '';
    activeConversationId = null;
  });

})();
