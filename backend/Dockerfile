FROM gcc:13-bookworm

WORKDIR /app

COPY *.hpp server.cpp ./

RUN g++ -std=c++17 -O2 server.cpp -o server

EXPOSE 8080

CMD ["./server"]
