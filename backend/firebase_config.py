import firebase_admin
from firebase_admin import credentials, firestore, auth
import os
from pathlib import Path

# Initialize Firebase Admin SDK
def initialize_firebase():
    if not firebase_admin._apps:
        # For production, use service account key file
        # For now, we'll use the project ID configuration
        try:
            # Try to initialize with default credentials
            firebase_admin.initialize_app({
                'projectId': os.environ.get('FIREBASE_PROJECT_ID', 'kailed-33b45')
            })
        except Exception as e:
            print(f"Firebase initialization error: {e}")
            # Initialize without credentials for development
            firebase_admin.initialize_app()
    
    return firestore.client()

# Global Firestore client
db = None

def get_firestore_client():
    global db
    if db is None:
        db = initialize_firebase()
    return db