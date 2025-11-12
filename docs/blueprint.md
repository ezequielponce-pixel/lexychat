# **App Name**: ChatConsolidator

## Core Features:

- Authentication: Secure user access with Firebase Authentication using email and password.
- File Upload from Drive: Allow users to select and upload WhatsApp backup files (txt or similar) directly from Google Drive.
- Historical Storage: Save processing projects (uploaded files and generated results) in a Firestore collection, allowing users to view their history.
- Audio Transcription Simulation: Simulate audio transcription into text, concatenating the transcribed text in chronological order. You can create a feature to fill in the transcribed data using placeholders to test the feature end-to-end.
- Chat Composition View: Display the consolidated chat (original text + transcriptions) in a readable and user-friendly format.
- Basic AI Analysis: Integrate an AI tool (e.g., Gemini or ChatGPT) to perform a basic analysis of the consolidated text, simulating a legal analysis or identifying key topics. The LLM reasons to decide if a specific text segment requires further analysis or inclusion in the summary based on its relevance to legal or thematic patterns.

## Style Guidelines:

- Primary color: Deep blue (#3F51B5) for a professional and trustworthy feel.
- Background color: Light gray (#F5F5F5) for a clean and modern look.
- Accent color: Soft lavender (#C5CAE9) for subtle highlights and interactive elements.
- Body font: 'Inter', sans-serif, for a clean and modern look.
- Headline font: 'Space Grotesk', sans-serif, to complement Inter, offering a bolder contrast and techy aesthetic.
- Use minimalist icons to represent actions and data types.
- Subtle animations on data loading and AI analysis.