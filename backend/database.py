import os
import logging
from neo4j import GraphDatabase, exceptions
from dotenv import load_dotenv

load_dotenv()

URI = os.getenv("COGNODB_URI")
USER = os.getenv("COGNODB_USER", "cognodb")
PASSWORD = os.getenv("COGNODB_PASSWORD")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("cognodb")


class CognoManager:

  def __init__(self):
    self.driver = None
    if URI and PASSWORD:
      try:
        self.driver = GraphDatabase.driver(URI, auth=(USER, PASSWORD))
        self.driver.verify_connectivity()
        logger.info("Successfully connected to CognoDB Cloud via Bolt!")
      except Exception as e:
        logger.error(
            "Failed to establish connection to CognoDB: %s", str(e)
        )

  def close(self):
    if self.driver:
      self.driver.close()
      logger.info("Closed CognoDB driver connection.")

  def execute_read(self, cypher: str, parameters: dict = None):
    """Executes read queries cleanly with error handling."""
    if not self.driver:
      raise RuntimeError(
          "Database driver is not initialized. Check your environment"
          " variables."
      )

    try:
      with self.driver.session() as session:
        result = session.run(cypher, parameters or {})
        return [record.data() for record in result]
    except exceptions.DriverError as e:
      logger.error("Cypher Driver Error: %s", str(e))
      raise e
    except Exception as e:
      logger.error("Unexpected Database Query Error: %s", str(e))
      raise e


db = CognoManager()