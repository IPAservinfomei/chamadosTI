const API_KEY = "SUA_API_KEY_AQUI"; 
const SETORES = ['SF1', 'SF2', 'IC1', 'IC2', 'Coramdeo', 'Diretoria', 'Financeiro', 'Coordenação', 'DP/RH', 'Predial'];
const GRUPOS = ['Classapp', 'totvs', 'e-mail', 'rede wifi', 'impressora'];

document.getElementById('btnProcessar').addEventListener('click', processarChamado);

// Captura texto compartilhado via PWA
window.addEventListener('DOMContentLoaded', () => {
    const parsedUrl = new URL(window.location);
    const sharedText = parsedUrl.searchParams.get('text');
    if (sharedText) {
        document.getElementById('textoZap').value = sharedText;
        processarChamado();
    }
});

async function processarChamado() {
    const textarea = document.getElementById('textoZap');
    const texto = textarea.value.trim();
    if (!texto) return;

    const prompt = `Analise: "${texto}". Grupos: ${GRUPOS.join(', ')}. Setores: ${SETORES.join(', ')}. Responda APENAS JSON: {"grupo": "nome", "setor": "nome", "resumo": "resumo"}. Use "indefinido" se não souber.`;

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        const data = await response.json();
        const infoIA = JSON.parse(data.candidates[0].content.parts[0].text.replace(/```json|```/g, ''));
        criarCard(infoIA.grupo, infoIA.setor, infoIA.resumo);
    } catch (e) {
        criarCard('indefinido', 'Indefinido', texto);
    }
    textarea.value = '';
}

function criarCard(grupo, setor, resumo) {
    const coluna = document.getElementById(grupo.toLowerCase()) || document.getElementById('indefinido');
    const card = document.createElement('div');
    card.className = 'card';
    card.draggable = true;
    
    card.addEventListener('dragstart', () => card.classList.add('dragging'));
    card.addEventListener('dragend', () => card.classList.remove('dragging'));

    card.innerHTML = `
        <strong>Setor:</strong>
        <select>${SETORES.map(s => `<option ${s.toLowerCase()===setor.toLowerCase()?'selected':''}>${s}</option>`).join('')}</select>
        <p>${resumo}</p>
        <span class="delete-btn" onclick="this.closest('.card').remove()">Excluir</span>
    `;
    coluna.appendChild(card);
}

// Lógica de Drag and Drop
document.querySelectorAll('.column').forEach(col => {
    col.addEventListener('dragover', e => {
        e.preventDefault();
        col.classList.add('drag-over');
        const dragging = document.querySelector('.dragging');
        if (dragging) col.appendChild(dragging);
    });
    col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
    col.addEventListener('drop', () => col.classList.remove('drag-over'));
});