FROM node:24-alpine
WORKDIR /app
COPY --chown=node:node server.cjs ./
COPY --chown=node:node Slokkie ./Slokkie
USER node
ENV HOST=0.0.0.0 PORT=8787
EXPOSE 8787
CMD ["node", "server.cjs"]
