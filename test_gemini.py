import os
from google import genai
from dotenv import load_dotenv
from time import sleep

load_dotenv('.env')

client = genai.Client(api_key=os.getenv('GOOGLE_API_KEY'), http_options={'api_version': 'v1beta'})
print("Client initialized")

with open("test.txt", "w") as x: x.write("Hello World! Teach me about Newton's laws.")

f = client.files.upload(file="test.txt")
print("File uploaded:", f.name)

while f.state.name == "PROCESSING":
    sleep(1.0)
    print("Processing...")
    f = client.files.get(name=f.name)
    
print("File active:", f.state.name)

try:
    print("Calling generate_content")
    response = client.models.generate_content(
        model="gemini-1.5-flash",
        contents=[f, "Generate 2 video links using raw JSON formats."]
    )
    print("SUCCESS!")
    print(response.text)
except Exception as e:
    print("FAILED:", str(e))
