// Application AI To-Do List Generator
// Utilise l'API Google Gemini pour générer des listes de tâches

// Configuration
const CONFIG = {
    STORAGE_KEY: 'ai_todo_lists',
    API_KEY_STORAGE: 'gemini_api_key'
};

// État de l'application
let geminiService = null;
let currentTodos = [];

// Éléments DOM
const elements = {
    promptInput: document.getElementById('promptInput'),
    generateBtn: document.getElementById('generateBtn'),
    loadingSpinner: document.getElementById('loadingSpinner'),
    todoContainer: document.getElementById('todoContainer'),
    todoList: document.getElementById('todoList'),
    todoTitle: document.getElementById('todoTitle'),
    clearBtn: document.getElementById('clearBtn'),
    errorMessage: document.getElementById('errorMessage')
};

/**
 * Initialisation de l'application
 */
function init() {
    // Charger la clé API
    const apiKey = loadApiKey();
    
    if (!apiKey) {
        showError('⚠️ Clé API manquante. Veuillez configurer votre fichier .env avec votre clé Gemini API.');
        elements.generateBtn.disabled = true;
        return;
    }
    
    geminiService = new GeminiService(apiKey);
    
    // Ne pas charger les todos sauvegardés au démarrage
    // La liste reste vide jusqu'à une nouvelle génération
    
    // Event listeners
    elements.generateBtn.addEventListener('click', handleGenerate);
    elements.clearBtn.addEventListener('click', handleClear);
    elements.promptInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            handleGenerate();
        }
    });
    
    console.log('✅ Application initialisée');
}

/**
 * Charge la clé API depuis localStorage ou prompt
 */
function loadApiKey() {
    // Vérifier si la clé est déjà en localStorage
    let apiKey = localStorage.getItem(CONFIG.API_KEY_STORAGE);
    
    if (!apiKey) {
        // Utiliser la clé API de l'utilisateur (depuis .env.example)
        apiKey = 'AIzaSyCeDaPcHtN6eNBoQ8PoYxpsosaThqIQ48Q';
        
        // Si ce n'est pas la clé par défaut, demander à l'utilisateur
        if (!apiKey || apiKey === 'your_api_key_here') {
            apiKey = prompt(
                '🔑 Entrez votre clé API Google Gemini:\n\n' +
                'Obtenez-la gratuitement sur:\n' +
                'https://aistudio.google.com/app/apikey\n\n' +
                'Note: La clé sera sauvegardée localement dans votre navigateur.'
            );
        }
        
        if (apiKey && apiKey.trim()) {
            localStorage.setItem(CONFIG.API_KEY_STORAGE, apiKey.trim());
            return apiKey.trim();
        }
        
        return null;
    }
    
    return apiKey;
}

/**
 * Gère la génération de la liste de tâches
 */
async function handleGenerate() {
    const prompt = elements.promptInput.value.trim();
    
    if (!prompt) {
        showError('Veuillez entrer un objectif ou une description.');
        return;
    }
    
    if (!geminiService) {
        showError('Service Gemini non initialisé. Vérifiez votre clé API.');
        return;
    }
    
    try {
        // Afficher le loading
        setLoadingState(true);
        hideError();
        
        // Générer la liste avec Gemini
        const todos = await geminiService.generateTodoList(prompt);
        
        // Sauvegarder et afficher
        currentTodos = todos.map((task, index) => ({
            id: Date.now() + index,
            title: task.title,
            details: task.details,
            completed: false,
            expanded: false
        }));
        
        saveTodos();
        renderTodos();
        
        // Mettre à jour le titre
        elements.todoTitle.textContent = `📋 ${prompt}`;
        
        // Afficher le conteneur
        elements.todoContainer.classList.remove('hidden');
        
    } catch (error) {
        console.error('Erreur:', error);
        showError(`❌ Erreur: ${error.message}`);
    } finally {
        setLoadingState(false);
    }
}

/**
 * Affiche/masque l'état de chargement
 */
function setLoadingState(isLoading) {
    if (isLoading) {
        elements.generateBtn.disabled = true;
        elements.loadingSpinner.classList.remove('hidden');
        elements.todoContainer.classList.add('hidden');
    } else {
        elements.generateBtn.disabled = false;
        elements.loadingSpinner.classList.add('hidden');
    }
}

/**
 * Affiche les tâches dans l'interface
 */
function renderTodos() {
    elements.todoList.innerHTML = '';
    
    if (currentTodos.length === 0) {
        elements.todoContainer.classList.add('hidden');
        return;
    }
    
    currentTodos.forEach(todo => {
        const li = createTodoElement(todo);
        elements.todoList.appendChild(li);
    });
    
    elements.todoContainer.classList.remove('hidden');
}

/**
 * Crée un élément DOM pour une tâche
 */
function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.dataset.id = todo.id;
    
    // Conteneur principal
    const mainContent = document.createElement('div');
    mainContent.className = 'todo-main';
    
    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => handleToggle(todo.id));
    
    // Conteneur pour titre et bouton expand
    const headerContainer = document.createElement('div');
    headerContainer.className = 'todo-header-container';
    
    // Titre
    const title = document.createElement('span');
    title.className = 'todo-title';
    title.textContent = todo.title;
    
    // Bouton expand/collapse
    const expandBtn = document.createElement('button');
    expandBtn.className = 'todo-expand';
    expandBtn.innerHTML = todo.expanded ? '▼' : '▶';
    expandBtn.title = 'Voir les détails';
    expandBtn.addEventListener('click', () => handleExpand(todo.id));
    
    headerContainer.appendChild(title);
    headerContainer.appendChild(expandBtn);
    
    // Bouton supprimer
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'todo-delete';
    deleteBtn.innerHTML = '🗑️';
    deleteBtn.title = 'Supprimer';
    deleteBtn.addEventListener('click', () => handleDelete(todo.id));
    
    mainContent.appendChild(checkbox);
    mainContent.appendChild(headerContainer);
    mainContent.appendChild(deleteBtn);
    
    li.appendChild(mainContent);
    
    // Détails (cachés par défaut)
    if (todo.details) {
        const detailsDiv = document.createElement('div');
        detailsDiv.className = `todo-details ${todo.expanded ? 'expanded' : ''}`;
        detailsDiv.textContent = todo.details;
        li.appendChild(detailsDiv);
    }
    
    return li;
}

/**
 * Bascule l'état complété d'une tâche
 */
function handleToggle(id) {
    const todo = currentTodos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

/**
 * Bascule l'affichage des détails d'une tâche
 */
function handleExpand(id) {
    const todo = currentTodos.find(t => t.id === id);
    if (todo) {
        todo.expanded = !todo.expanded;
        saveTodos();
        renderTodos();
    }
}

/**
 * Supprime une tâche
 */
function handleDelete(id) {
    currentTodos = currentTodos.filter(t => t.id !== id);
    saveTodos();
    renderTodos();
}

/**
 * Efface toute la liste
 */
function handleClear() {
    if (currentTodos.length === 0) return;
    
    const confirmed = confirm('Êtes-vous sûr de vouloir effacer toute la liste ?');
    if (confirmed) {
        currentTodos = [];
        elements.promptInput.value = '';
        saveTodos();
        renderTodos();
    }
}

/**
 * Sauvegarde les todos dans localStorage
 */
function saveTodos() {
    try {
        // Ne plus sauvegarder automatiquement dans localStorage
        // Les todos seront réinitialisés à chaque actualisation
        // localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(currentTodos));
    } catch (error) {
        console.error('Erreur de sauvegarde:', error);
    }
}

/**
 * Charge les todos depuis localStorage
 */
function loadSavedTodos() {
    try {
        // Ne plus charger les todos sauvegardés
        // La liste commence toujours vide après actualisation
        currentTodos = [];
    } catch (error) {
        console.error('Erreur de chargement:', error);
    }
}

/**
 * Affiche un message d'erreur
 */
function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorMessage.classList.remove('hidden');
}

/**
 * Masque le message d'erreur
 */
function hideError() {
    elements.errorMessage.classList.add('hidden');
}

// Démarrer l'application au chargement
document.addEventListener('DOMContentLoaded', init);
