// navigation/types.ts

// Interface pour l’objet `user` que vous passez partout
export interface User {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    role: string;
    // éventuellement :
    confirm?: boolean;
    blocked?: boolean;
}

// Déclaration de toutes vos routes et de leurs params
export type RootStackParamList = {
    // Login peut recevoir un message + type de toast
    Login: {
        toastMessage?: string;
        toastType?: 'success' | 'error' | 'info';
    };
    ForgetPassword: undefined;

    // Pas de param pour l’inscription ni le reset
    Signup: undefined;

    // Écrans principaux
    Home: { user: User };
    Profile: { user: User };

    // Historique et Dashboard reçoivent un email
    History: { user: User };
    Dashboard: { user: User };

    // Espace Admin (si besoin, rajoutez `user` en param)
    AdminPage: undefined;

    // Gestion des utilisateurs/photos
    GereCompte: { user: User };
    GerePhoto: { user: User };
};
