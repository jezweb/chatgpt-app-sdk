#!/bin/bash
# Simple script to test the ChatGPT App MCP endpoints

BASE_URL="http://localhost:8787/api/mcp"

echo "========================================="
echo "ChatGPT App SDK - MCP Endpoint Tester"
echo "========================================="
echo ""

echo "1. Testing tools/list endpoint..."
echo "-----------------------------------"
curl -s -X POST "$BASE_URL" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}' | jq '.'
echo ""
echo ""

echo "2. Testing show_portfolio tool (all projects)..."
echo "-----------------------------------"
curl -s -X POST "$BASE_URL" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "show_portfolio", "arguments": {}}}' | jq '.result.structuredContent.projects[] | {title, category, technologies}'
echo ""
echo ""

echo "3. Testing show_portfolio tool (ai-integration category)..."
echo "-----------------------------------"
curl -s -X POST "$BASE_URL" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "show_portfolio", "arguments": {"category": "ai-integration"}}}' | jq '.result.structuredContent.projects[] | {title, description}'
echo ""
echo ""

echo "4. Testing contact_about_project tool..."
echo "-----------------------------------"
curl -s -X POST "$BASE_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 4,
    "method": "tools/call",
    "params": {
      "name": "contact_about_project",
      "arguments": {
        "name": "Test User",
        "email": "test@example.com",
        "comment": "Interested in learning more about your projects!",
        "projects_viewed": ["bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"]
      }
    }
  }' | jq '.'
echo ""
echo ""

echo "========================================="
echo "All tests complete!"
echo "========================================="
