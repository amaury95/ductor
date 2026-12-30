setup:
	@mkdir -p public/content

encrypt: setup
	@go run github.com/amaury95/toolbox@latest encrypt recursive --from content/ --to public/content/ --env ENCRYPTION_KEY
	@find public/content -name '*.md' -delete # the course plans are for the tutor only

build:
	@npm run build

deploy: encrypt build
	@npm run deploy