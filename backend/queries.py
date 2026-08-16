# 1. Multi-Hop Gap Analysis (User -> Skill -> Role -> Missing Skill -> Course)
# Traverses 4 Hops to find courses teaching skills required for target roles that user lacks.
SKILL_GAP_ANALYSIS_QUERY = """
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
"""

# 2. Collaborative Recommendation ("People who know what you know also learned Y")
# Traverses 3 Hops: User -> Skill -> Peer Users -> Peer Skills
PEER_SKILL_RECOMMENDATION_QUERY = """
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
"""

# 3. Helper to fetch all available Users and Roles for UI Dropdowns
GET_METADATA_QUERY = """
MATCH (u:User)
WITH collect({id: u.id, name: u.name, title: u.title}) AS users
MATCH (r:Role)
WITH users, collect({id: r.id, title: r.title, department: r.department}) AS roles
RETURN users, roles
"""

# 4. Fetch Full Graph Data formatted for Force-Directed Graph UI Visualizer
GET_FULL_GRAPH_QUERY = """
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
"""

# 5. Fetch Summary Graph Metrics
GET_STATS_QUERY = """
MATCH (n)
OPTIONAL MATCH (n)-[r]->()
RETURN 
    count(DISTINCT n) AS totalNodes,
    count(DISTINCT r) AS totalRelationships,
    count(DISTINCT CASE WHEN 'User' IN labels(n) THEN n END) AS userCount,
    count(DISTINCT CASE WHEN 'Skill' IN labels(n) THEN n END) AS skillCount,
    count(DISTINCT CASE WHEN 'Role' IN labels(n) THEN n END) AS roleCount,
    count(DISTINCT CASE WHEN 'Course' IN labels(n) THEN n END) AS courseCount
"""

