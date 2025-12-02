from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from .core.settings import settings
from typing import Optional
import pymongo # Import pymongo to access ASCENDING/DESCENDING if needed, though strictly not required for just string names

client: Optional[AsyncIOMotorClient] = None
db: Optional[AsyncIOMotorDatabase] = None


async def connect_to_mongo():
    global client, db
    try:
        client = AsyncIOMotorClient(settings.MONGO_URI, serverSelectionTimeoutMS=5000)
        db = client[settings.DATABASE_NAME]
        
        # 1. Email should always be unique
        await db.users.create_index("email", unique=True)

        # --- FIX STARTS HERE ---
        # We try to drop the old strict index first, otherwise creating the new one might fail
        try:
            await db.users.drop_index("registration_number_1")
        except Exception:
            pass # Index might not exist yet, which is fine

        # Create the new Partial Index
        # This allows multiple users (like Admins) to have 'null' registration numbers
        # It only enforces uniqueness if the value is a string.
        await db.users.create_index(
            "registration_number", 
            unique=True, 
            partialFilterExpression={"registration_number": {"$type": "string"}}
        )
        # --- FIX ENDS HERE ---

        await db.student_master.create_index("registration_number", unique=True)
        await db.payments.create_index("order_id")
        await db.payments.create_index("user_id")
        
        print(f"Connected to MongoDB: {settings.DATABASE_NAME}")
    except Exception as e:
        print(f"Warning: MongoDB connection failed: {str(e)}")
        print("Application will run without database until MongoDB is available")
        client = None
        db = None


async def close_mongo_connection():
    global client
    if client:
        client.close()
        print("Closed MongoDB connection")


def get_database() -> Optional[AsyncIOMotorDatabase]:
    return db