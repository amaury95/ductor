setup:
	@mkdir -p public/content

encrypt: setup
	@go run github.com/amaury95/toolbox@latest encrypt recursive --from content/ --to public/content/ --env ENCRYPTION_KEY
