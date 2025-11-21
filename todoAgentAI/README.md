# 🤖 AI To-Do List Generator

Une application web qui utilise l'IA Google Gemini pour générer automatiquement des listes de tâches structurées à partir de vos objectifs.

## 🌟 Fonctionnalités

- **Génération intelligente** : Décrivez votre objectif et l'IA crée un plan d'action détaillé
- **Interface moderne** : Design sombre et épuré avec animations fluides
- **Gestion des tâches** : Cochez, supprimez et gérez vos tâches facilement
- **Persistance locale** : Vos listes sont sauvegardées dans le navigateur
- **JavaScript pur** : Aucun framework nécessaire, simple et performant

## 🚀 Installation

1. **Clonez ou téléchargez ce projet**

2. **Obtenez une clé API Gemini**
   - Allez sur [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Créez une nouvelle clé API gratuite

3. **Configurez votre clé API**
   - Copiez `.env.example` vers `.env`
   - Remplacez `your_api_key_here` par votre vraie clé API

4. **Ouvrez l'application**
   - Ouvrez `index.html` directement dans votre navigateur
   - Ou utilisez un serveur local pour éviter les problèmes CORS

## 📝 Utilisation

1. Entrez votre objectif dans la zone de texte (ex: "Je veux apprendre React")
2. Cliquez sur "Générer ma liste"
3. L'IA analyse votre demande et crée un plan d'action
4. Cochez les tâches au fur et à mesure de votre progression
5. Supprimez les tâches terminées si besoin

## 🛠️ Technologies

- **HTML5/CSS3** : Interface utilisateur
- **JavaScript ES6+** : Logique applicative
- **Google Gemini API** : Intelligence artificielle
- **LocalStorage** : Persistance des données

## 📦 Structure du projet

```
todoAgentAI/
├── index.html          # Page principale
├── style.css          # Styles et design
├── app.js             # Logique principale de l'application
├── gemini-service.js  # Service d'intégration API Gemini
├── .env.example       # Template pour la configuration
├── .gitignore         # Fichiers à ignorer
└── README.md          # Documentation
```


## 💡 Exemples de prompts

- "Je veux apprendre le JavaScript"
- "Créer un site web portfolio"
- "Organiser un voyage à Paris"
- "Préparer un entretien d'embauche"
- "Apprendre à jouer de la guitare"

