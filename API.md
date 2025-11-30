# CodeSync Live - API Documentation

## Base URL

```
http://localhost:3000/api
```

For production: Replace with your deployed URL

## Authentication

Currently, the API doesn't require authentication. Future versions will include OAuth2/JWT authentication.

## Response Format

All responses are in JSON format:

### Success Response (2xx)
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Operation successful"
}
```

### Error Response (4xx, 5xx)
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

---

## Sessions API

### Create Session
Create a new collaborative session.

**Endpoint:** `POST /api/sessions`

**Request Body:**
```json
{
  "title": "My Coding Session",
  "description": "Learning JavaScript",
  "isPublic": true,
  "password": null
}
```

**Response:**
```json
{
  "id": "swift-coder-123",
  "title": "My Coding Session",
  "description": "Learning JavaScript",
  "isPublic": true,
  "code": "",
  "language": "javascript",
  "users": [],
  "chatMessages": [],
  "snapshots": [],
  "createdAt": "2024-12-01T10:00:00Z",
  "updatedAt": "2024-12-01T10:00:00Z"
}
```

### Get Session
Retrieve session details.

**Endpoint:** `GET /api/sessions?id=swift-coder-123`

**Response:** Session object (see above)

### List Public Sessions
Get all public sessions.

**Endpoint:** `GET /api/sessions`

**Response:**
```json
{
  "sessions": [
    { /* session objects */ }
  ]
}
```

### Update Session
Update session code or metadata.

**Endpoint:** `PUT /api/sessions/:id`

**Request Body:**
```json
{
  "code": "console.log('Hello, World!');",
  "language": "javascript",
  "title": "Updated Title"
}
```

### Delete Session
Delete a session.

**Endpoint:** `DELETE /api/sessions/:id`

---

## Code Execution API

### Execute Code
Execute code in a sandboxed environment.

**Endpoint:** `POST /api/execute`

**Request Body:**
```json
{
  "code": "console.log('Hello, World!');",
  "language": "javascript",
  "timeout": 10000,
  "stdin": ""
}
```

**Parameters:**
- `code` (string, required): Code to execute
- `language` (string, required): Programming language
- `timeout` (number, optional): Execution timeout in ms (default: 10000)
- `stdin` (string, optional): Standard input

**Response:**
```json
{
  "success": true,
  "stdout": "Hello, World!\n",
  "stderr": "",
  "executionTime": 45,
  "memoryUsed": 2097152,
  "exitCode": 0,
  "timestamp": "2024-12-01T10:05:00Z"
}
```

**Supported Languages:**
- `javascript`
- `python`
- `cpp`
- `java`
- `rust`
- `go`
- `typescript`
- `c`

**Error Response:**
```json
{
  "success": false,
  "stdout": "",
  "stderr": "SyntaxError: Unexpected token",
  "executionTime": 10,
  "memoryUsed": 0,
  "exitCode": 1,
  "timestamp": "2024-12-01T10:05:00Z"
}
```

---

## AI Assistant API

### Get Suggestions
Get AI suggestions for code improvements.

**Endpoint:** `POST /api/ai`

**Request Body:**
```json
{
  "action": "suggest",
  "code": "const x = 1;\nconst y = 2;\nconst z = x + y;",
  "language": "javascript",
  "context": "Variable naming and structure"
}
```

### Review Code
Get comprehensive code review.

**Endpoint:** `POST /api/ai`

**Request Body:**
```json
{
  "action": "review",
  "code": "function add(a, b) { return a + b; }",
  "language": "javascript"
}
```

**Response:**
```json
[
  {
    "id": "ai-review-1",
    "type": "review",
    "content": "✓ Code is well-structured",
    "timestamp": "2024-12-01T10:05:00Z"
  },
  {
    "id": "ai-review-2",
    "type": "review",
    "content": "⚠ Consider adding error handling",
    "timestamp": "2024-12-01T10:05:00Z"
  }
]
```

### Fix Error
Get suggestions to fix an error.

**Endpoint:** `POST /api/ai`

**Request Body:**
```json
{
  "action": "fix",
  "code": "const arr = [1, 2, 3]\nconsole.log(arr.map(x => x * 2)",
  "language": "javascript",
  "error": "SyntaxError: missing ) after argument list"
}
```

### Explain Code
Get an explanation of your code.

**Endpoint:** `POST /api/ai`

**Request Body:**
```json
{
  "action": "explain",
  "code": "const result = array.filter(x => x > 5).map(x => x * 2);",
  "language": "javascript"
}
```

### Generate Tests
Generate test cases for code.

**Endpoint:** `POST /api/ai`

**Request Body:**
```json
{
  "action": "tests",
  "code": "function fibonacci(n) { return n <= 1 ? n : fibonacci(n-1) + fibonacci(n-2); }",
  "language": "javascript"
}
```

---

## Chat API

### Send Message
Send a chat message in a session.

**Endpoint:** `POST /api/chat/messages`

**Request Body:**
```json
{
  "sessionId": "swift-coder-123",
  "userId": "user-456",
  "userName": "Alice",
  "content": "Let's optimize this function",
  "codeSnippet": "function test() { return 42; }"
}
```

**Response:**
```json
{
  "id": "msg-789",
  "sessionId": "swift-coder-123",
  "userId": "user-456",
  "userName": "Alice",
  "content": "Let's optimize this function",
  "codeSnippet": "function test() { return 42; }",
  "timestamp": "2024-12-01T10:05:00Z",
  "userColor": "#FF6B6B"
}
```

### Get Chat History
Retrieve chat messages for a session.

**Endpoint:** `GET /api/chat/messages?sessionId=swift-coder-123`

**Parameters:**
- `sessionId` (string, required): Session ID
- `limit` (number, optional): Max messages to return (default: 100)
- `offset` (number, optional): Pagination offset (default: 0)

**Response:**
```json
{
  "messages": [
    { /* message objects */ }
  ],
  "total": 42,
  "limit": 100,
  "offset": 0
}
```

---

## Version Control API

### Create Snapshot
Create a code snapshot/checkpoint.

**Endpoint:** `POST /api/snapshots`

**Request Body:**
```json
{
  "sessionId": "swift-coder-123",
  "code": "console.log('Version 1');",
  "description": "Initial implementation",
  "isManual": true
}
```

### Get Snapshots
Retrieve all snapshots for a session.

**Endpoint:** `GET /api/snapshots?sessionId=swift-coder-123`

### Get Diff
Compare two snapshots or code versions.

**Endpoint:** `POST /api/snapshots/diff`

**Request Body:**
```json
{
  "oldCode": "const x = 1;",
  "newCode": "const x = 2;",
  "language": "javascript"
}
```

**Response:**
```json
{
  "changes": [
    { "type": "remove", "content": "const x = 1;" },
    { "type": "add", "content": "const x = 2;" }
  ],
  "similarity": 50
}
```

---

## Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `INVALID_REQUEST` | 400 | Missing or invalid parameters |
| `SESSION_NOT_FOUND` | 404 | Session does not exist |
| `UNAUTHORIZED` | 401 | Missing or invalid credentials |
| `FORBIDDEN` | 403 | Access denied |
| `EXECUTION_TIMEOUT` | 408 | Code execution exceeded timeout |
| `MEMORY_EXCEEDED` | 413 | Memory limit exceeded |
| `RATE_LIMITED` | 429 | Too many requests |
| `SERVER_ERROR` | 500 | Internal server error |

---

## Rate Limiting

- **Execution limit**: 100 requests/hour per session
- **API calls**: 1000 requests/hour per IP
- **Chat messages**: 100 messages/minute per user

Response headers include:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1701417600
```

---

## WebSocket Events

Connect to WebSocket for real-time updates:

```javascript
const ws = new WebSocket('ws://localhost:3001/sessions/swift-coder-123');

// Listen to events
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log(data.type, data.payload);
};
```

### Event Types

- `user-joined`: User joined session
- `user-left`: User left session
- `code-changed`: Code updated
- `cursor-moved`: User cursor moved
- `message-sent`: New chat message
- `snapshot-created`: Snapshot saved
- `execution-started`: Code execution started
- `execution-completed`: Code execution completed

---

## Best Practices

1. **Error Handling**: Always handle potential errors in responses
2. **Timeouts**: Set appropriate timeouts for long operations
3. **Rate Limiting**: Implement exponential backoff for retries
4. **Caching**: Cache session data locally when possible
5. **Validation**: Validate all inputs before sending

## Code Examples

### JavaScript/Node.js

```javascript
// Execute code
const response = await fetch('/api/execute', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    code: 'console.log("Hello");',
    language: 'javascript'
  })
});

const result = await response.json();
console.log(result.stdout);
```

### Python

```python
import requests

# Create session
response = requests.post('http://localhost:3000/api/sessions', json={
    'title': 'My Session',
    'isPublic': True
})

session = response.json()
print(f"Session ID: {session['id']}")
```

---

## Support

For API issues, documentation requests, or feature suggestions, please:
1. Check existing documentation
2. Review error messages and codes
3. Open a GitHub issue with details
4. Contact support@codesync.live

---

**Last Updated**: December 2024
**API Version**: 1.0
