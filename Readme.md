# SkillGraph 🕸️
> **Skill Gap & Career Path Analytics Engine Backed by CognoDB Cloud**

SkillGraph is a fullstack web application designed to solve career transition and skill gap analysis using graph database traversals. Built on **CognoDB Cloud** (openCypher over Bolt protocol), FastAPI, and React, SkillGraph models candidates, tech skills, target job roles, and educational courses as connected nodes to execute multi-hop graph queries instantly.

---

## 💡 Why a Graph Database?

Relational databases (RDBMS) struggle when queries revolve around **variable-length connections, multi-hop paths, and collaborative recommendations**. 

In SkillGraph, answering a simple candidate question:
> *"Given my current skills, what skills am I missing for a 'Graph Database Engineer' role, and which courses will teach me those exact missing skills?"*

### The Relational SQL Approach (Awkward & Complex)
In a traditional relational schema (`users`, `user_skills`, `skills`, `role_requirements`, `roles`, `courses`, `course_skills`), this requires a complex **4-table INNER/LEFT JOIN with NOT EXISTS subqueries**:
```sql
SELECT s.name AS missing_skill, r_req.importance, c.title AS course_title
FROM roles r
JOIN role_requirements r_req ON r.id = r_req.role_id
JOIN skills s ON r_req.skill_id = s.id
LEFT JOIN courses c ON c.teaches_skill_id = s.id
WHERE r.id = 'role_graph'
  AND s.id NOT IN (
    SELECT skill_id FROM user_skills WHERE user_id = 'usr_alice'
  )
ORDER BY r_req.importance DESC;
```
*Problems with SQL:*
- Hardcoded table relationships make variable-length path traversals rigid.
- Performance degrades exponentially as join depth increases.

### The CognoDB openCypher Approach (Elegant Graph Traversal)
In CognoDB, relationships are first-class entities. The exact 4-hop traversal is expressed naturally as a pattern match:
```cypher
MATCH (u:User {id: $userId})
MATCH (r:Role {id: $roleId})
MATCH (r)-[req:REQUIRES_SKILL]->(neededSkill:Skill)
WHERE NOT (u)-[:HAS_SKILL]->(neededSkill)
OPTIONAL MATCH (c:Course)-[:TEACHES]->(neededSkill)
RETURN neededSkill.name, req.importance, collect(c) AS recommendedCourses;
```
*Gains over Relational DB:*
1. **Intuitive Pattern Matching**: Traverses `User -> Skill -> Role -> Missing Skill -> Course` without indexing overhead or redundant joins.
2. **Sub-millisecond Graph Traversals**: Traverses graph edges directly via memory pointers rather than computing dynamic cross-joins.
3. **Flexibility**: New entity types (e.g., `Certifications`, `Projects`) can be connected with typed relationships without altering existing schemas or running complex SQL migrations.

---

## 📐 Graph Data Model

The SkillGraph dataset models four main node types interconnected by three typed relationships:

### Data Model Diagram (Mermaid)

```mermaid
graph TD
    User(("User Node<br/>(id, name, title)"))
    Role(("Role Node<br/>(id, title, department, minSalary)"))
    Skill(("Skill Node<br/>(id, name, category)"))
    Course(("Course Node<br/>(id, title, platform, url)"))

    User -- ":HAS_SKILL {proficiency}" --> Skill
    Role -- ":REQUIRES_SKILL {importance}" --> Skill
    Course -- ":TEACHES {level}" --> Skill
```

### Nodes & Properties
- **`User`**: `{ id: STRING, name: STRING, title: STRING }`
- **`Skill`**: `{ id: STRING, name: STRING, category: STRING }`
- **`Role`**: `{ id: STRING, title: STRING, department: STRING, minSalary: INT }`
- **`Course`**: `{ id: STRING, title: STRING, platform: STRING, url: STRING }`

### Typed Relationships & Properties
- `(User)-[:HAS_SKILL {proficiency: 'Beginner'|'Intermediate'|'Advanced'}]->(Skill)`
- `(Role)-[:REQUIRES_SKILL {importance: 'Must-Have'|'Nice-to-Have'}]->(Skill)`
- `(Course)-[:TEACHES {level: 'Intermediate'|'Advanced'}]->(Skill)`

---

## ⚡ Cypher Queries Explained

All database interactions use **parameterized Cypher queries** over the official Neo4j Python driver.

### 1. 4-Hop Skill Gap Analysis & Recommended Courses
Traverses **User ➔ Skill ➔ Role ➔ Missing Skill ➔ Course** to identify candidate gaps and recommend exact learning paths.
```cypher
MATCH (u:User {id: $userId})
MATCH (r:Role {id: $roleId})
MATCH (r)-[req:REQUIRES_SKILL]->(neededSkill:Skill)
WHERE NOT (u)-[:HAS_SKILL]->(neededSkill)
OPTIONAL MATCH (c:Course)-[:TEACHES]->(neededSkill)
RETURN 
    neededSkill.name AS missingSkill,
    neededSkill.category AS category,
    req.importance AS importance,
    collect(DISTINCT {
        id: c.id, 
        title: c.title, 
        platform: c.platform, 
        url: c.url
    }) AS recommendedCourses
ORDER BY req.importance DESC, missingSkill ASC
```

### 2. 3-Hop Collaborative Filtering ("People like you learned...")
Traverses **User ➔ Skill ➔ Peer User ➔ Peer Skill** to surface peer-based skill recommendations.
```cypher
MATCH (u:User {id: $userId})-[:HAS_SKILL]->(s:Skill)
MATCH (peer:User)-[:HAS_SKILL]->(s)
WHERE peer.id <> u.id
MATCH (peer)-[:HAS_SKILL]->(peerSkill:Skill)
WHERE NOT (u)-[:HAS_SKILL]->(peerSkill)
RETURN 
    peerSkill.name AS recommendedSkill,
    peerSkill.category AS category,
    count(DISTINCT peer) AS peerFrequency
ORDER BY peerFrequency DESC
LIMIT $limit
```

### 3. Full Graph Data Export for Interactive Force Web
Returns nodes and edges for rendering the 2D force-directed interactive node web.
```cypher
MATCH (n)
OPTIONAL MATCH (n)-[r]->(m)
RETURN 
    id(n) AS source_id, 
    labels(n)[0] AS source_type, 
    properties(n) AS source_props,
    type(r) AS rel_type,
    id(m) AS target_id, 
    labels(m)[0] AS target_type, 
    properties(m) AS target_props
LIMIT 300
```

---

## ☁️ CognoDB Cloud Setup

1. **Sign Up**: Register at [https://console.cognodb.com/signup](https://console.cognodb.com/signup).
2. **Create Instance**: Create a free (`c0`) instance.
3. **Save Connection Details**:
   - Connection URI: `bolt+s://<instance-id>.databases.cognodb.com`
   - User: `cognodb`
   - Password: `<your-generated-password>`
4. **Environment Variables**: Create `backend/.env` containing:
   ```env
   COGNODB_URI=bolt+s://db-b9289d25.databases.cognodb.com
   COGNODB_USER=cognodb
   COGNODB_PASSWORD=f8075f75060649500c072af8b5328eb2
   PORT=8000
   ```

---

## 🚀 Local Installation & Run Instructions

### Prerequisites
- Python 3.9+
- Node.js 18+

### 1. Backend Setup & Data Seeding
```bash
cd backend

# Create & activate virtual environment (optional)
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Seed CognoDB Database with graph schema & realistic dataset
python seed.py

# Start FastAPI server
python -m uvicorn app:app --host 127.0.0.1 --port 8000 --reload
```
*Backend API runs at:* `http://127.0.0.1:8000` (Swagger docs available at `http://127.0.0.1:8000/docs`).

### 2. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start Vite React development server
npm run dev
```
*Frontend runs at:* `http://localhost:5173/`

---

## 📁 Repository Structure

```
skill_graph_app/
├── .gitignore               # Protects .env secrets & dependencies
├── Readme.md                # Submission documentation & data model
├── backend/
│   ├── .env                 # CognoDB connection secrets (gitignored)
│   ├── .env.example         # Template environment file
│   ├── app.py               # FastAPI backend endpoints
│   ├── database.py          # Neo4j driver connection manager
│   ├── queries.py           # Parameterized Cypher graph queries
│   ├── seed.py              # CognoDB seed script
│   └── requirements.txt     # Python dependencies
└── frontend/
    ├── package.json         # React & Vite dependencies
    └── src/
        ├── App.jsx          # Main application & metrics header
        └── components/
            ├── Dashboard.jsx        # 4-Hop Gap Analysis & Courses
            └── GraphVisualizer.jsx  # Interactive 2D Force-Directed Web
```

---

## 📧 Submission Info
- **Assignment**: Wexa AI Candidate Take-Home Assignment (CognoDB Assignment 2)
- **Target Email**: `hr@wexa.ai`
- **Subject**: `CognoDB Assignment 2 – Candidate Submission`
