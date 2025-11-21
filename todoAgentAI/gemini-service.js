// Service pour interagir avec l'API Google Gemini
class GeminiService {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
    }

    /**
     * Génère une liste de tâches basée sur le prompt de l'utilisateur
     * @param {string} userPrompt - L'objectif ou la demande de l'utilisateur
     * @returns {Promise<Array>} Liste de tâches structurées
     */
    async generateTodoList(userPrompt) {
        const systemPrompt = `Tu es un assistant IA spécialisé dans la création de plans d'action structurés.

Ton rôle : Analyser la demande de l'utilisateur et créer une liste de tâches avec titre et détails.

Format de réponse attendu (JSON uniquement, sans texte avant/après) :
[
  {
    "title": "Titre court de la tâche",
    "details": "Description détaillée avec les étapes spécifiques à suivre"
  }
]

Règles importantes :
1. Crée entre 5 et 8 tâches selon la complexité
2. Le titre doit être court et clair (5-8 mots max)
3. Les détails doivent expliquer concrètement comment réaliser la tâche
4. Ordonne les tâches logiquement (du plus simple au plus avancé)
5. Utilise un langage motivant et positif
6. Réponds UNIQUEMENT avec un tableau JSON valide

Demande de l'utilisateur : ${userPrompt}`;

        try {
            const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: systemPrompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 2000,
                    }
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || `Erreur API: ${response.status}`);
            }

            const data = await response.json();
            
            // Extraire le texte de la réponse
            const generatedText = data.candidates[0]?.content?.parts[0]?.text;
            
            if (!generatedText) {
                throw new Error('Aucune réponse générée par l\'IA');
            }

            // Parser la réponse JSON
            const todoList = this.parseGeminiResponse(generatedText);
            
            return todoList;

        } catch (error) {
            console.error('Erreur lors de la génération:', error);
            throw error;
        }
    }

    /**
     * Parse la réponse de Gemini pour extraire le JSON
     * @param {string} text - Texte brut de la réponse
     * @returns {Array} Liste de tâches
     */
    parseGeminiResponse(text) {
        try {
            // Nettoyer le texte (enlever les balises markdown si présentes)
            let cleanText = text.trim();
            
            // Enlever les ```json ou ``` si présents
            cleanText = cleanText.replace(/```json\s*/g, '').replace(/```\s*/g, '');
            
            // Nettoyer les caractères problématiques qui peuvent casser le JSON
            cleanText = cleanText.replace(/[\u0000-\u001F\u007F-\u009F]/g, '');
            
            // Parser le JSON
            const parsed = JSON.parse(cleanText);
            
            // Vérifier que c'est bien un tableau
            if (!Array.isArray(parsed)) {
                throw new Error('Format de réponse invalide');
            }
            
            // Valider et normaliser les tâches
            const tasks = parsed
                .filter(task => task && typeof task === 'object')
                .map(task => {
                    // Si c'est une string simple (ancien format), convertir
                    if (typeof task === 'string') {
                        return {
                            title: task.substring(0, 60),
                            details: task
                        };
                    }
                    // Sinon prendre title et details
                    return {
                        title: task.title || 'Tâche sans titre',
                        details: task.details || task.description || ''
                    };
                })
                .filter(task => task.title.trim().length > 0);
            
            if (tasks.length === 0) {
                throw new Error('Aucune tâche valide générée');
            }
            
            return tasks;
            
        } catch (error) {
            console.error('Erreur de parsing:', error);
            
            // Fallback : essayer d'extraire des lignes de texte
            const lines = text
                .split('\n')
                .map(line => line.trim())
                .filter(line => line.length > 0 && !line.startsWith('[') && !line.startsWith(']') && !line.startsWith('{') && !line.startsWith('}'))
                .map(line => line.replace(/^[-•*\d.]+\s*/, '').replace(/[",]/g, '')) // Enlever les bullets et guillemets
                .filter(line => line.length > 5); // Garder seulement les lignes substantielles
            
            if (lines.length > 0) {
                return lines.map(line => ({
                    title: line.substring(0, 60),
                    details: line
                }));
            }
            
            throw new Error('Impossible de parser la réponse de l\'IA');
        }
    }
}
