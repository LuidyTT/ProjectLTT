document.addEventListener('DOMContentLoaded', () => {
    const garageForm = document.getElementById('garageForm');
    const garageGrid = document.getElementById('garageGrid');
    const garageEmpty = document.getElementById('garageEmpty');
    const garageFilterButtons = document.querySelectorAll('.garage-filter-btn');
    const garageSubmitBtn = document.getElementById('garageSubmitBtn');
    const garageCancelEditBtn = document.getElementById('garageCancelEditBtn');
    const garageEditId = document.getElementById('garageEditId');
    const garageModal = document.getElementById('garageModal');
    const openGarageModalBtn = document.getElementById('openGarageModalBtn');
    const closeGarageModalBtn = document.getElementById('closeGarageModalBtn');
    const garageModalTitle = document.getElementById('garageModalTitle');
    const garageTotalValue = document.getElementById('garageTotalValue');

    if (!garageForm || !garageGrid || !garageEmpty || !garageSubmitBtn || !garageCancelEditBtn || !garageEditId || !garageModal || !openGarageModalBtn || !closeGarageModalBtn || !garageModalTitle || !garageTotalValue) return;

    const STORAGE_KEY = 'tteles_virtual_garage';
    const categoryLabels = {
        suv: 'SUV',
        motorbike: 'Motorbike',
        supersport: 'Supersport',
        hypersport: 'Hypersport',
        sedan: 'Sedan',
        coupe: 'Coupe',
        'gran-turismo': 'Gran Turismo',
        'shooting-brake': 'Shooting Brake',
        aviao: 'Aviao',
        helicoptero: 'Helicoptero',
        jato: 'Jato',
        outro: 'Outro'
    };

    let activeGarageFilter = 'all';
    let garageItems = loadGarageItems();
    let draggedCardId = '';

    function loadGarageItems() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            return [];
        }
    }

    function saveGarageItems() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(garageItems));
    }

    function categoryLabel(category) {
        return categoryLabels[category] || 'Outro';
    }

    function createSpecItem(label, value) {
        if (!value) return null;
        const li = document.createElement('li');
        li.textContent = `${label}: ${value}`;
        return li;
    }

    function parsePriceToNumber(value) {
        if (!value) return 0;

        const cleaned = String(value).replace(/[^\d.,]/g, '').trim();
        if (!cleaned) return 0;

        const hasComma = cleaned.includes(',');
        const hasDot = cleaned.includes('.');

        // pt-BR decimal: 1.234.567,89
        if (hasComma && hasDot) {
            const normalized = cleaned.replace(/\./g, '').replace(',', '.');
            const parsed = Number(normalized);
            return Number.isFinite(parsed) ? parsed : 0;
        }

        // only comma: decimal or thousands, accept both
        if (hasComma && !hasDot) {
            const parts = cleaned.split(',');
            const normalized = parts.length === 2
                ? `${parts[0].replace(/\D/g, '')}.${parts[1].replace(/\D/g, '')}`
                : cleaned.replace(/,/g, '');
            const parsed = Number(normalized);
            return Number.isFinite(parsed) ? parsed : 0;
        }

        // only dot: if multiple dots, treat as thousands separators
        if (hasDot && !hasComma) {
            const dotCount = (cleaned.match(/\./g) || []).length;
            const normalized = dotCount > 1 ? cleaned.replace(/\./g, '') : cleaned;
            const parsed = Number(normalized);
            return Number.isFinite(parsed) ? parsed : 0;
        }

        const parsed = Number(cleaned);
        return Number.isFinite(parsed) ? parsed : 0;
    }

    function formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }

    function openModal() {
        garageModal.classList.add('open');
        garageModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        garageModal.classList.remove('open');
        garageModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    function resetFormMode() {
        garageEditId.value = '';
        garageSubmitBtn.textContent = 'Salvar Veiculo';
        garageModalTitle.textContent = 'Adicionar Veiculo';
        garageCancelEditBtn.hidden = true;
    }

    function fillForm(item) {
        garageForm.elements.modelo.value = item.modelo || '';
        garageForm.elements.marca.value = item.marca || '';
        garageForm.elements.ano.value = item.ano || '';
        garageForm.elements.categoria.value = item.categoria || 'outro';
        garageForm.elements.motorizacao.value = item.motorizacao || '';
        garageForm.elements.potencia.value = item.potencia || '';
        garageForm.elements.zeroCem.value = item.zeroCem || '';
        garageForm.elements.velocidadeMax.value = item.velocidadeMax || '';
        garageForm.elements.preco.value = item.preco || '';
        garageForm.elements.imageUrl.value = item.imageUrl || '';
        garageForm.elements.referenceUrl.value = item.referenceUrl || '';
    }

    function startEdit(itemId) {
        const item = garageItems.find((garageItem) => garageItem.id === itemId);
        if (!item) return;

        fillForm(item);
        garageEditId.value = item.id;
        garageSubmitBtn.textContent = 'Salvar Alteracao';
        garageModalTitle.textContent = 'Editar Veiculo';
        garageCancelEditBtn.hidden = false;
        openModal();
    }

    function renderGarage() {
        garageGrid.innerHTML = '';

        const totalGarageValue = garageItems.reduce((sum, item) => {
            return sum + parsePriceToNumber(item.preco);
        }, 0);
        garageTotalValue.textContent = formatCurrency(totalGarageValue);

        const filteredItems = garageItems.filter((item) => {
            return activeGarageFilter === 'all' || item.categoria === activeGarageFilter;
        });

        garageEmpty.style.display = filteredItems.length === 0 ? 'block' : 'none';

        filteredItems.forEach((item) => {
            const card = document.createElement('article');
            card.className = 'garage-card';
            card.dataset.id = item.id;
            card.draggable = true;

            const mediaLink = document.createElement('a');
            mediaLink.className = 'garage-media';
            mediaLink.href = item.referenceUrl || '#';
            mediaLink.target = '_blank';
            mediaLink.rel = 'noopener noreferrer';

            const image = document.createElement('img');
            image.src = item.imageUrl;
            image.alt = item.modelo;
            mediaLink.appendChild(image);

            const content = document.createElement('div');
            content.className = 'garage-content';

            const head = document.createElement('div');
            head.className = 'garage-head';

            const title = document.createElement('h3');
            title.textContent = item.modelo;

            const badge = document.createElement('span');
            badge.className = 'garage-badge';
            badge.textContent = categoryLabel(item.categoria);

            head.appendChild(title);
            head.appendChild(badge);

            const meta = document.createElement('p');
            meta.className = 'garage-meta';
            meta.textContent = `${item.marca}${item.ano ? ` | ${item.ano}` : ''}`;

            const price = document.createElement('p');
            price.className = 'garage-price';
            price.textContent = item.preco ? `Preco: ${item.preco}` : 'Preco: Nao informado';

            const specs = document.createElement('ul');
            specs.className = 'garage-specs';

            const specsToAdd = [
                createSpecItem('Motorizacao', item.motorizacao),
                createSpecItem('Potencia', item.potencia),
                createSpecItem('0-100', item.zeroCem),
                createSpecItem('V. Max', item.velocidadeMax)
            ];

            specsToAdd.forEach((spec) => {
                if (spec) specs.appendChild(spec);
            });

            const actions = document.createElement('div');
            actions.className = 'garage-card-actions';

            const editButton = document.createElement('button');
            editButton.type = 'button';
            editButton.className = 'garage-edit';
            editButton.dataset.editId = item.id;
            editButton.textContent = 'Editar';

            const removeButton = document.createElement('button');
            removeButton.type = 'button';
            removeButton.className = 'garage-remove';
            removeButton.dataset.removeId = item.id;
            removeButton.textContent = 'Remover';

            actions.appendChild(editButton);
            actions.appendChild(removeButton);

            content.appendChild(head);
            content.appendChild(meta);
            content.appendChild(price);
            content.appendChild(specs);
            content.appendChild(actions);

            card.appendChild(mediaLink);
            card.appendChild(content);
            garageGrid.appendChild(card);
        });
    }

    function reorderGarageItems(draggedId, targetId) {
        if (!draggedId || !targetId || draggedId === targetId) return;

        const fromIndex = garageItems.findIndex((item) => item.id === draggedId);
        const toIndex = garageItems.findIndex((item) => item.id === targetId);

        if (fromIndex < 0 || toIndex < 0) return;

        const [movedItem] = garageItems.splice(fromIndex, 1);
        garageItems.splice(toIndex, 0, movedItem);
        saveGarageItems();
        renderGarage();
    }

    garageForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const formData = new FormData(garageForm);
        const itemPayload = {
            modelo: String(formData.get('modelo') || '').trim(),
            marca: String(formData.get('marca') || '').trim(),
            ano: String(formData.get('ano') || '').trim(),
            categoria: String(formData.get('categoria') || 'outro').trim(),
            motorizacao: String(formData.get('motorizacao') || '').trim(),
            potencia: String(formData.get('potencia') || '').trim(),
            zeroCem: String(formData.get('zeroCem') || '').trim(),
            velocidadeMax: String(formData.get('velocidadeMax') || '').trim(),
            preco: String(formData.get('preco') || '').trim(),
            imageUrl: String(formData.get('imageUrl') || '').trim(),
            referenceUrl: String(formData.get('referenceUrl') || '').trim()
        };

        if (!itemPayload.modelo || !itemPayload.marca || !itemPayload.imageUrl) {
            alert('Preencha modelo, marca e URL da imagem.');
            return;
        }

        const editingId = garageEditId.value;

        if (editingId) {
            garageItems = garageItems.map((item) => {
                if (item.id !== editingId) return item;
                return { ...item, ...itemPayload };
            });
        } else {
            garageItems.unshift({
                id: String(Date.now()),
                ...itemPayload
            });
        }

        saveGarageItems();
        renderGarage();
        garageForm.reset();
        resetFormMode();
        closeModal();
    });

    garageCancelEditBtn.addEventListener('click', () => {
        garageForm.reset();
        resetFormMode();
        closeModal();
    });

    openGarageModalBtn.addEventListener('click', () => {
        garageForm.reset();
        resetFormMode();
        openModal();
    });

    closeGarageModalBtn.addEventListener('click', () => {
        closeModal();
    });

    garageModal.addEventListener('click', (event) => {
        if (event.target === garageModal) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeModal();
        }
    });

    garageFilterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const selectedFilter = button.dataset.garageFilter || 'all';
            activeGarageFilter = selectedFilter;

            garageFilterButtons.forEach((btn) => btn.classList.remove('active'));
            button.classList.add('active');

            renderGarage();
        });
    });

    garageGrid.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;

        const editId = target.dataset.editId;
        if (editId) {
            startEdit(editId);
            return;
        }

        const removeId = target.dataset.removeId;
        if (!removeId) return;

        garageItems = garageItems.filter((item) => item.id !== removeId);
        saveGarageItems();
        renderGarage();

        if (garageEditId.value === removeId) {
            garageForm.reset();
            resetFormMode();
            closeModal();
        }
    });

    garageGrid.addEventListener('dragstart', (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;

        const card = target.closest('.garage-card');
        if (!(card instanceof HTMLElement)) return;

        draggedCardId = card.dataset.id || '';
        card.classList.add('is-dragging');
        if (event.dataTransfer) {
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', draggedCardId);
        }
    });

    garageGrid.addEventListener('dragover', (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;

        const card = target.closest('.garage-card');
        if (!(card instanceof HTMLElement)) return;
        if (!draggedCardId || card.dataset.id === draggedCardId) return;

        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    });

    garageGrid.addEventListener('dragenter', (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;

        const card = target.closest('.garage-card');
        if (!(card instanceof HTMLElement)) return;
        if (!draggedCardId || card.dataset.id === draggedCardId) return;

        card.classList.add('drag-over');
    });

    garageGrid.addEventListener('dragleave', (event) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;

        const card = target.closest('.garage-card');
        if (!(card instanceof HTMLElement)) return;

        card.classList.remove('drag-over');
    });

    garageGrid.addEventListener('drop', (event) => {
        event.preventDefault();
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;

        const card = target.closest('.garage-card');
        if (!(card instanceof HTMLElement)) return;

        const targetId = card.dataset.id || '';
        card.classList.remove('drag-over');
        reorderGarageItems(draggedCardId, targetId);
        draggedCardId = '';
    });

    garageGrid.addEventListener('dragend', () => {
        draggedCardId = '';
        garageGrid.querySelectorAll('.garage-card').forEach((card) => {
            card.classList.remove('is-dragging', 'drag-over');
        });
    });

    resetFormMode();
    renderGarage();
});


