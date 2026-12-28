from mongodb import db

db.test.insert_one({
    "name": "Tenzoo Test"
})

print("MongoDB Connected Successfully!")