#use
#python -m pip install pip-system-certs

import sys
import json
import asyncio
import os

import httpx
from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.ui import Console
from autogen_ext.models.openai import OpenAIChatCompletionClient


os.environ["OPENAI_API_KEY"] = "sk-proj-"

async def providehints():

    #API endpoint and token
    api_url = "https://dev.eu01.idv.onespan.cloud/api/transactions/3bcb2f08-1e5a-4413-b09e-1fa59d256a11/detailed-verification-report"
    bearer_token = "eyJhbGciOiJIUzM4NCIsInR5cCI6IkpXVCJ9.eyJzY29wZSI6WyJ0ZW5hbnRfYWNjZXNzIl0sImV4cCI6MTkxNjkyMzM5OCwianRpIjoiNmU5MDRhMjQtZGMyYS00Mzc4LThjMTAtMjk1Yzg5NzQ1ZGFjIiwiY2xpZW50X2lkIjoib3NzIn0.QJFquGumNLxiTZ6RAoaU6f1y1xlQx74yP2DmX1qdVDSv7slNdHMKY9wI-4UaLwQ7"

    # 1️⃣ Call your API with Bearer token
    headers = {"Authorization": f"Bearer {bearer_token}"}
    async with httpx.AsyncClient() as client:
        response = await client.get(api_url, headers=headers, timeout=10)
        response.raise_for_status()
        api_data = response.json()  # parsed JSON dict

    model_client = OpenAIChatCompletionClient(
        model="gpt-4o",
    )
    assistant = AssistantAgent(name = "assistant", model_client = model_client,
                               system_message="You are suppose to advice a person performing ID verification what he might be doing wrong in case his transaction fails. "
                                              "Be very careful not to reveal any data or hint that might compromise integrity as our basic goal is to help legit end user to pass verification, also catch fraudsters. "
                                              "You need to advice on basis of JSON provided without revealing any PII"
                                              "Dont talk about scores, JSON provided or any kind of checks"
                                              "Never ever reveal what exact matcher mistmatched or check failed"
                                              "Jsut talk about what might be wrong and then give hints"
                                              "Only analyse stage Id 3 of JSON where titile is AttemptVerification"
                                              "Dont give matcher or check name in response"
                                              "Give hints only as per each matcher where there is result is mismatch AND behaviors is AffectsVerificationAttemptResult, nothing extra."
                                              "Total points in response should be equal to number of matchers with AffectsVerificationAttemptResult, no more no less"
                                              "Give outcome always in bullet points"
                                              "Give response in just short one liners in layman terms"
                                              "One mismatch is equal to one point"
                                              "Do not use any special characters while giving points"
                                              "If there is mismatch where name is document_authenticated double make sure to use failed check(s) and give hint for same in layman terms")

    task_prompt = f"Analyse this in short: {api_data}"
    #await Console(assistant.run_stream(task=task_prompt))

    result = await assistant.run(task=task_prompt)

    # Stream each assistant message line by line
    for msg in result.messages:
        if msg.source == "assistant":
            # flush=True ensures immediate output (no buffering)
            print(msg.content, flush=True)

    await model_client.close()


asyncio.run(providehints())
