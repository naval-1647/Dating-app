# API Examples - Real Request/Response Formats

## Authentication Endpoints

### 1. Signup
**Request:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123",
  "phone": "+1234567890"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Account created successfully. Please verify your email.",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "john@example.com",
      "phone": "+1234567890",
      "isVerified": false,
      "createdAt": "2026-03-25T10:30:00Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Login
**Request:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "john@example.com",
      "isVerified": true,
      "isOnline": true
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## Profile Endpoints

### 3. Create Profile
**Request:**
```json
{
  "name": "John Doe",
  "age": 28,
  "gender": "male",
  "lookingFor": "female",
  "bio": "Love hiking and traveling",
  "interests": ["hiking", "photography", "travel"],
  "height": 180,
  "education": "University of Technology",
  "occupation": "Software Engineer",
  "relationshipStatus": "single",
  "children": false,
  "drinking": "sometimes",
  "smoking": "never",
  "diet": "non-vegetarian"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Profile created successfully",
  "data": {
    "profile": {
      "_id": "507f1f77bcf86cd799439012",
      "user": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "age": 28,
      "gender": "male",
      "lookingFor": "female",
      "bio": "Love hiking and traveling",
      "interests": ["hiking", "photography", "travel"],
      "height": 180,
      "education": "University of Technology",
      "occupation": "Software Engineer",
      "photos": [],
      "createdAt": "2026-03-25T10:35:00Z"
    }
  }
}
```

### 4. Update Profile
**Request:**
```json
{
  "bio": "Updated bio - software engineer who loves adventure",
  "interests": ["hiking", "photography", "travel", "coding"]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "profile": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "John Doe",
      "age": 28,
      "bio": "Updated bio - software engineer who loves adventure",
      "interests": ["hiking", "photography", "travel", "coding"]
    }
  }
}
```

### 5. Update Location
**Request:**
```json
{
  "latitude": 40.7128,
  "longitude": -74.0060,
  "city": "New York",
  "state": "NY",
  "country": "USA",
  "zipCode": "10001"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Location updated successfully",
  "data": {
    "profile": {
      "_id": "507f1f77bcf86cd799439012",
      "location": {
        "type": "Point",
        "coordinates": [-74.0060, 40.7128]
      },
      "address": {
        "city": "New York",
        "state": "NY",
        "country": "USA",
        "zipCode": "10001"
      }
    }
  }
}
```

### 6. Get My Profile
**Request:**
```
GET /api/profile/me
Authorization: Bearer {accessToken}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "profile": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "John Doe",
      "age": 28,
      "gender": "male",
      "bio": "Love hiking and traveling",
      "interests": ["hiking", "photography", "travel"],
      "photos": []
    }
  }
}
```

---

## Swipe Endpoints

### 7. Get Suggestions
**Request:**
```
GET /api/swipe/suggestions?limit=10&page=1&gender=female&minAge=25&maxAge=35&distance=50
Authorization: Bearer {accessToken}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "profiles": [
      {
        "_id": "507f1f77bcf86cd799439020",
        "name": "Jane Smith",
        "age": 26,
        "gender": "female",
        "bio": "Loves traveling",
        "interests": ["travel", "music", "hiking"],
        "photos": [
          {
            "url": "https://res.cloudinary.com/...",
            "isPrimary": true
          }
        ],
        "distance": "2.35"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 50,
      "hasMore": true
    }
  }
}
```

### 8. Swipe on Someone
**Request:**
```json
{
  "action": "like",
  "note": "Hey, I like your profile!"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Swiped successfully",
  "data": {
    "match": {
      "_id": "507f1f77bcf86cd799439030",
      "users": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439020"],
      "isMatched": true,
      "isBlocked": false,
      "lastMessage": null,
      "createdAt": "2026-03-25T10:40:00Z"
    },
    "isNewMatch": true
  }
}
```

---

## Match Endpoints

### 9. Get All Matches
**Request:**
```
GET /api/matches?limit=20&page=1
Authorization: Bearer {accessToken}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "matches": [
      {
        "_id": "507f1f77bcf86cd799439030",
        "users": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439020"],
        "isMatched": true,
        "lastMessageAt": "2026-03-25T11:00:00Z",
        "otherUser": {
          "_id": "507f1f77bcf86cd799439020",
          "profile": {
            "name": "Jane Smith",
            "photos": []
          },
          "isOnline": true,
          "lastSeen": "2026-03-25T11:15:00Z"
        }
      }
    ]
  }
}
```

### 10. Block a Match
**Request:**
```json
{
  "block": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Match blocked successfully"
}
```

---

## Chat Endpoints

### 11. Send Message
**Request:**
```json
{
  "content": "Hey! How are you?",
  "type": "text"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Message sent successfully",
  "data": {
    "message": {
      "_id": "507f1f77bcf86cd799439040",
      "match": "507f1f77bcf86cd799439030",
      "sender": "507f1f77bcf86cd799439011",
      "receiver": "507f1f77bcf86cd799439020",
      "content": "Hey! How are you?",
      "type": "text",
      "isRead": false,
      "createdAt": "2026-03-25T11:20:00Z"
    }
  }
}
```

### 12. Get Messages
**Request:**
```
GET /api/chat/messages/{matchId}?limit=20
Authorization: Bearer {accessToken}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "messages": [
      {
        "_id": "507f1f77bcf86cd799439040",
        "sender": {
          "_id": "507f1f77bcf86cd799439011",
          "name": "John Doe"
        },
        "content": "Hey! How are you?",
        "type": "text",
        "isRead": true,
        "readAt": "2026-03-25T11:25:00Z",
        "createdAt": "2026-03-25T11:20:00Z"
      }
    ]
  }
}
```

---

## Notification Endpoints

### 13. Get Notifications
**Request:**
```
GET /api/notifications?limit=20&unreadOnly=true
Authorization: Bearer {accessToken}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "_id": "507f1f77bcf86cd799439050",
        "type": "match",
        "title": "New Match!",
        "message": "You matched with Jane Smith",
        "isRead": false,
        "imageUrl": "https://...",
        "data": {
          "userId": "507f1f77bcf86cd799439020",
          "matchId": "507f1f77bcf86cd799439030"
        },
        "createdAt": "2026-03-25T10:40:00Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 1,
      "totalItems": 5
    }
  }
}
```

### 14. Get Unread Count
**Request:**
```
GET /api/notifications/unread-count
Authorization: Bearer {accessToken}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "count": 3
  }
}
```

---

## Error Response Examples

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Invalid email/phone or password"
}
```

### 409 Conflict
```json
{
  "success": false,
  "message": "User with this email or phone already exists"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## Quick Copy-Paste Examples

### Create Profile with All Fields
```bash
curl -X POST http://localhost:5000/api/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "name": "John Doe",
    "age": 28,
    "gender": "male",
    "lookingFor": "female",
    "bio": "Love hiking and traveling",
    "interests": ["hiking", "photography", "travel"],
    "height": 180,
    "education": "University of Technology",
    "occupation": "Software Engineer",
    "relationshipStatus": "single",
    "children": false,
    "drinking": "sometimes",
    "smoking": "never",
    "diet": "non-vegetarian"
  }'
```

### Update Profile
```bash
curl -X PUT http://localhost:5000/api/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "bio": "Updated bio here",
    "interests": ["hiking", "photography"]
  }'
```

### Swipe Like
```bash
curl -X POST http://localhost:5000/api/swipe/USER_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "action": "like",
    "note": "Hey!"
  }'
```
