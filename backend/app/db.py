from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from pymongo.errors import OperationFailure
from typing import Optional
from .core.settings import settings


client: Optional[AsyncIOMotorClient] = None
db: Optional[AsyncIOMotorDatabase] = None


async def safe_create_index(collection, keys, **kwargs):
    """
    Safely create an index. If a conflicting index exists,
    log it and skip silently (Render will not show warnings).
    """
    try:
        await collection.create_index(keys, **kwargs)
    except OperationFailure as e:
        msg = str(e)

        # Ignore known conflicts
        if (
            "IndexOptionsConflict" in msg or
            "already exists" in msg or
            "duplicate key" in msg
        ):
            print(f"⚠️ Skipped creating index on '{collection.name}' due to conflict: {keys}")
            return

        raise  # Re-throw unexpected errors


async def connect_to_mongo():
    global client, db

    try:
        client = AsyncIOMotorClient(
            settings.MONGO_URI,
            serverSelectionTimeoutMS=5000
        )
        db = client[settings.DATABASE_NAME]

        # USERS COLLECTION
        await safe_create_index(db.users, "email", unique=True)

        # Clean wrong index names silently
        try:
            await db.users.drop_index("registration_number_1")
        except Exception:
            pass

        # Create the correct partial unique index
        await safe_create_index(
            db.users,
            "registration_number",
            unique=True,
            name="users_reg_unique",
            partialFilterExpression={"registration_number": {"$type": "string"}}
        )

        # STUDENT MASTER
        await safe_create_index(
            db.student_master,
            "registration_number",
            unique=True,
            name="master_reg_unique"
        )

        # PAYMENTS
        await safe_create_index(db.payments, "order_id")
        await safe_create_index(db.payments, "user_id")

        print(f"✅ Connected to MongoDB: {settings.DATABASE_NAME}")

    except Exception as e:
        print(f"⚠️ MongoDB connection failed: {e}")
        print("Running without database temporarily...")
        client = None
        db = None


async def close_mongo_connection():
    global client
    if client:
        client.close()
        print("Closed MongoDB connection")


def get_database() -> Optional[AsyncIOMotorDatabase]:
    return db
