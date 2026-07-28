const fs = require('fs');
let rules = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function getUserData() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data;
    }
    
    function isSuperAdmin() {
      return request.auth != null && request.auth.token != null && request.auth.token.email != null && (request.auth.token.email == 'muthuraj20122003@gmail.com' || request.auth.token.email == '112111103@jipmer.ac.in');
    }

    function isAdmin() {
      let userDoc = get(/databases/$(database)/documents/users/$(request.auth.uid));
      return userDoc != null && userDoc.data.role == 'admin';
    }

    function isRepOrAdmin() {
      let userDoc = get(/databases/$(database)/documents/users/$(request.auth.uid));
      return userDoc != null && (userDoc.data.role == 'rep' || userDoc.data.role == 'admin');
    }

    function isStaff() {
      let userDoc = get(/databases/$(database)/documents/users/$(request.auth.uid));
      return userDoc != null && (userDoc.data.role == 'rep' || userDoc.data.role == 'admin' || userDoc.data.role == 'comm');
    }

    match /users/{userId} {
      allow read: if isAuthenticated();
      // Allow users to create their own profile, default to intern
      allow create: if isAuthenticated() && request.auth.uid == userId;
      // Allow update if admin or own profile
      allow update: if isAuthenticated() && (
        (request.auth.uid == userId && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role', 'email'])) || 
        (isAdmin() && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role'])) || 
        isSuperAdmin()
      );
      allow delete: if isAuthenticated() && isSuperAdmin();
    }
    
    match /tickets/{ticketId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      // Staff can update status, title, merge info etc. Interns can update to add upvotes.
      allow update: if isAuthenticated(); 
      // ONLY Admin or Rep can delete tickets
      allow delete: if isAuthenticated() && isRepOrAdmin();
    }

    match /comments/{commentId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      // Rep/Admin can update comments. Author can update too.
      allow update: if isAuthenticated() && (request.auth.uid == resource.data.authorId || isRepOrAdmin());
      // ONLY Admin or Rep can delete comments
      allow delete: if isAuthenticated() && isRepOrAdmin();
    }

    match /messages/{messageId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update: if isAuthenticated() && request.auth.uid == resource.data.senderId;
      // ONLY Admin or Rep can delete messages
      allow delete: if isAuthenticated() && isRepOrAdmin();
    }
  }
}
`;
fs.writeFileSync('firestore.rules', rules);
console.log('Updated firestore.rules');
