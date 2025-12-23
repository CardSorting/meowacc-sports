#!/bin/bash
# Generate a dummy image
echo "Creating dummy image..."
printf "fake image content" > test_image.txt

# curl upload
echo "Uploading test_image.txt to /admin/upload..."
curl -X POST -H "X-Admin-Token: changeme" -F "file=@test_image.txt;type=text/plain" http://localhost:3001/admin/upload

echo -e "\nDone."
rm test_image.txt
