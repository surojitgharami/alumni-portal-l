# Pseudo-code for your Backend API
@router.post("/admin/create-faculty")
async def create_faculty(data: FacultySchema):
    # 1. Check if email exists
    if await db.users.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email already registered")

    # 2. Hash Password
    hashed_password = hash_password(data.password)

    # 3. Create User Object
    # Notice: registration_number is explicitly None
    # We rely on the "Partial Index" we created earlier to allow this
    new_user = {
        "name": data.name,
        "email": data.email,
        "role": "faculty",
        "department": data.department,
        "designation": data.designation,
        "employee_id": data.employee_id,
        "password": hashed_password,
        "registration_number": None,  # This keeps it unlinked from alumni logic
        "passout_year": None,
        "is_verified": True,
        "created_at": datetime.now()
    }

    await db.users.insert_one(new_user)
    return {"message": "Faculty created successfully"}