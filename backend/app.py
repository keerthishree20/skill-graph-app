from database import db
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from queries import (
    GET_FULL_GRAPH_QUERY,
    GET_METADATA_QUERY,
    GET_STATS_QUERY,
    PEER_SKILL_RECOMMENDATION_QUERY,
    SKILL_GAP_ANALYSIS_QUERY,
)

app = FastAPI(
    title="SkillGraph API",
    description="Skill Gap & Career Path Recommender backed by CognoDB",
    version="1.0.0",
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
  """Checks CognoDB connectivity."""
  if not db.driver:
    raise HTTPException(
        status_code=503, detail="Database driver connection uninitialized"
    )
  return {"status": "online", "database": "CognoDB Cloud (Bolt Protocol)"}


@app.get("/api/metadata")
def get_metadata():
  """Fetches available users and roles for dropdown options."""
  try:
    results = db.execute_read(GET_METADATA_QUERY)
    if results:
      return results[0]
    return {"users": [], "roles": []}
  except Exception as e:
    raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/users/{user_id}/gap-analysis/{role_id}")
def get_skill_gap_analysis(user_id: str, role_id: str):
  """4-Hop Traversal: User -> Skill -> Role -> Missing Skill -> Course."""
  try:
    results = db.execute_read(
        SKILL_GAP_ANALYSIS_QUERY, {"userId": user_id, "roleId": role_id}
    )
    return {
        "user_id": user_id,
        "target_role_id": role_id,
        "missing_skills": results,
    }
  except Exception as e:
    raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/users/{user_id}/recommendations")
def get_peer_recommendations(user_id: str, limit: int = 5):
  """3-Hop Traversal: 'People who know what you know also learned Y'."""
  try:
    results = db.execute_read(
        PEER_SKILL_RECOMMENDATION_QUERY, {"userId": user_id, "limit": limit}
    )
    return {"user_id": user_id, "recommended_skills": results}
  except Exception as e:
    raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/graph")
def get_graph_data():
  """Returns nodes and edges formatted for Force Graph Visualizer."""
  try:
    results = db.execute_read(GET_FULL_GRAPH_QUERY)
    return {"graph": results}
  except Exception as e:
    raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/stats")
def get_graph_stats():
  """Returns node counts, relationship counts, and entity breakdowns."""
  try:
    results = db.execute_read(GET_STATS_QUERY)
    if results:
      return results[0]
    return {
        "totalNodes": 0,
        "totalRelationships": 0,
        "userCount": 0,
        "skillCount": 0,
        "roleCount": 0,
        "courseCount": 0,
    }
  except Exception as e:
    raise HTTPException(status_code=500, detail=str(e))



if __name__ == "__main__":
  import uvicorn

  uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)