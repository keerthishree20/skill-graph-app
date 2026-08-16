import sys
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

from database import db


def run_seed():
  if not db.driver:
    print(
        "❌ Error: Database driver connection failed. Check your backend/.env"
        " settings!"
    )
    sys.exit(1)

  print("🧹 Wiping existing graph database...")
  db.execute_read("MATCH (n) DETACH DELETE n")

  print("🔒 Setting up uniqueness constraints...")
  db.execute_read(
      "CREATE CONSTRAINT IF NOT EXISTS FOR (u:User) REQUIRE u.id IS UNIQUE"
  )
  db.execute_read(
      "CREATE CONSTRAINT IF NOT EXISTS FOR (s:Skill) REQUIRE s.id IS UNIQUE"
  )
  db.execute_read(
      "CREATE CONSTRAINT IF NOT EXISTS FOR (r:Role) REQUIRE r.id IS UNIQUE"
  )
  db.execute_read(
      "CREATE CONSTRAINT IF NOT EXISTS FOR (c:Course) REQUIRE c.id IS UNIQUE"
  )

  print("🌱 Seeding Users, Skills, Roles, and Courses...")
  seed_cypher = """
    // --- 1. Create Skills ---
    MERGE (py:Skill {id: 'sk_py', name: 'Python', category: 'Backend'})
    MERGE (cy:Skill {id: 'sk_cy', name: 'Cypher Query Language', category: 'Database'})
    MERGE (fast:Skill {id: 'sk_fast', name: 'FastAPI', category: 'Backend'})
    MERGE (react:Skill {id: 'sk_react', name: 'React', category: 'Frontend'})
    MERGE (docker:Skill {id: 'sk_doc', name: 'Docker', category: 'DevOps'})
    MERGE (k8s:Skill {id: 'sk_k8s', name: 'Kubernetes', category: 'DevOps'})
    MERGE (ml:Skill {id: 'sk_ml', name: 'Machine Learning', category: 'AI/ML'})
    MERGE (pytorch:Skill {id: 'sk_torch', name: 'PyTorch', category: 'AI/ML'})
    MERGE (graphql:Skill {id: 'sk_gql', name: 'GraphQL', category: 'Backend'})
    MERGE (pg:Skill {id: 'sk_pg', name: 'PostgreSQL', category: 'Database'})
    MERGE (tailwind:Skill {id: 'sk_tw', name: 'Tailwind CSS', category: 'Frontend'})

    // --- 2. Create Roles ---
    MERGE (graphEng:Role {id: 'role_graph', title: 'Graph Database Engineer', department: 'Data Platform', minSalary: 135000})
    MERGE (fullstack:Role {id: 'role_fs', title: 'Fullstack AI Engineer', department: 'Engineering', minSalary: 145000})
    MERGE (mlRole:Role {id: 'role_ml', title: 'Senior AI / ML Specialist', department: 'AI Research', minSalary: 160000})
    MERGE (devopsRole:Role {id: 'role_devops', title: 'Cloud & DevOps Lead', department: 'Infrastructure', minSalary: 150000})

    // --- 3. Role Prerequisites ---
    MERGE (graphEng)-[:REQUIRES_SKILL {importance: 'Must-Have'}]->(py)
    MERGE (graphEng)-[:REQUIRES_SKILL {importance: 'Must-Have'}]->(cy)
    MERGE (graphEng)-[:REQUIRES_SKILL {importance: 'Nice-to-Have'}]->(docker)
    MERGE (graphEng)-[:REQUIRES_SKILL {importance: 'Nice-to-Have'}]->(graphql)

    MERGE (fullstack)-[:REQUIRES_SKILL {importance: 'Must-Have'}]->(py)
    MERGE (fullstack)-[:REQUIRES_SKILL {importance: 'Must-Have'}]->(react)
    MERGE (fullstack)-[:REQUIRES_SKILL {importance: 'Must-Have'}]->(fast)
    MERGE (fullstack)-[:REQUIRES_SKILL {importance: 'Nice-to-Have'}]->(ml)
    MERGE (fullstack)-[:REQUIRES_SKILL {importance: 'Nice-to-Have'}]->(tailwind)

    MERGE (mlRole)-[:REQUIRES_SKILL {importance: 'Must-Have'}]->(py)
    MERGE (mlRole)-[:REQUIRES_SKILL {importance: 'Must-Have'}]->(ml)
    MERGE (mlRole)-[:REQUIRES_SKILL {importance: 'Must-Have'}]->(pytorch)
    MERGE (mlRole)-[:REQUIRES_SKILL {importance: 'Nice-to-Have'}]->(fast)

    MERGE (devopsRole)-[:REQUIRES_SKILL {importance: 'Must-Have'}]->(docker)
    MERGE (devopsRole)-[:REQUIRES_SKILL {importance: 'Must-Have'}]->(k8s)
    MERGE (devopsRole)-[:REQUIRES_SKILL {importance: 'Nice-to-Have'}]->(py)

    // --- 4. Create Users ---
    MERGE (u1:User {id: 'usr_alice', name: 'Alice Chen', title: 'Junior Software Engineer'})
    MERGE (u2:User {id: 'usr_bob', name: 'Bob Smith', title: 'Backend Developer'})
    MERGE (u3:User {id: 'usr_charlie', name: 'Charlie Davis', title: 'Site Reliability Engineer'})
    MERGE (u4:User {id: 'usr_diana', name: 'Diana Prince', title: 'Data Scientist'})
    MERGE (u5:User {id: 'usr_evan', name: 'Evan Wright', title: 'Frontend Specialist'})

    // User Skills (HAS_SKILL)
    MERGE (u1)-[:HAS_SKILL {proficiency: 'Intermediate'}]->(py)
    MERGE (u1)-[:HAS_SKILL {proficiency: 'Beginner'}]->(react)

    MERGE (u2)-[:HAS_SKILL {proficiency: 'Advanced'}]->(py)
    MERGE (u2)-[:HAS_SKILL {proficiency: 'Intermediate'}]->(cy)
    MERGE (u2)-[:HAS_SKILL {proficiency: 'Intermediate'}]->(docker)
    MERGE (u2)-[:HAS_SKILL {proficiency: 'Advanced'}]->(fast)

    MERGE (u3)-[:HAS_SKILL {proficiency: 'Advanced'}]->(docker)
    MERGE (u3)-[:HAS_SKILL {proficiency: 'Advanced'}]->(k8s)
    MERGE (u3)-[:HAS_SKILL {proficiency: 'Intermediate'}]->(py)

    MERGE (u4)-[:HAS_SKILL {proficiency: 'Advanced'}]->(py)
    MERGE (u4)-[:HAS_SKILL {proficiency: 'Advanced'}]->(ml)
    MERGE (u4)-[:HAS_SKILL {proficiency: 'Intermediate'}]->(pytorch)
    MERGE (u4)-[:HAS_SKILL {proficiency: 'Intermediate'}]->(cy)

    MERGE (u5)-[:HAS_SKILL {proficiency: 'Advanced'}]->(react)
    MERGE (u5)-[:HAS_SKILL {proficiency: 'Advanced'}]->(tailwind)
    MERGE (u5)-[:HAS_SKILL {proficiency: 'Beginner'}]->(graphql)

    // --- 5. Create Courses ---
    MERGE (c1:Course {id: 'crs_cypher', title: 'CognoDB & Cypher Graph Masterclass', platform: 'Wexa Academy', url: 'https://cognodb.com/docs'})
    MERGE (c2:Course {id: 'crs_fastapi', title: 'High Performance APIs with FastAPI', platform: 'Udemy', url: 'https://fastapi.tiangolo.com'})
    MERGE (c3:Course {id: 'crs_ml', title: 'Applied Machine Learning Intensive', platform: 'Coursera', url: 'https://coursera.org'})
    MERGE (c4:Course {id: 'crs_graphql', title: 'Modern API Design with GraphQL', platform: 'Pluralsight', url: 'https://graphql.org'})
    MERGE (c5:Course {id: 'crs_k8s', title: 'Cloud Native Kubernetes Architecture', platform: 'Linux Foundation', url: 'https://kubernetes.io'})
    MERGE (c6:Course {id: 'crs_torch', title: 'Deep Learning with PyTorch', platform: 'DeepLearning.AI', url: 'https://pytorch.org'})

    // Course Capabilities (TEACHES)
    MERGE (c1)-[:TEACHES {level: 'Advanced'}]->(cy)
    MERGE (c2)-[:TEACHES {level: 'Intermediate'}]->(fast)
    MERGE (c3)-[:TEACHES {level: 'Advanced'}]->(ml)
    MERGE (c4)-[:TEACHES {level: 'Intermediate'}]->(graphql)
    MERGE (c5)-[:TEACHES {level: 'Advanced'}]->(k8s)
    MERGE (c6)-[:TEACHES {level: 'Advanced'}]->(pytorch)
    """

  db.execute_read(seed_cypher)
  print("✅ Database successfully seeded with nodes and relationships!")


if __name__ == "__main__":
  run_seed()