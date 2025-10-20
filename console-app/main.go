// Package main provides - The entry point into the application
package main

import (
	"context"
	"fmt"
	"os"

	"github.com/redis/go-redis/v9"
)

func main() {
	ctx := context.Background()

	rdb := redis.NewClient(&redis.Options{
		Addr:     "localhost:6379",
		Password: "",
		DB:       0,
	})

	pong, err := rdb.Ping(ctx).Result()

	if err != nil {
		fmt.Printf("could not connect to redis -> %v \n", err)
		os.Exit(1)
	}

	fmt.Printf("PING -> %v \n", pong)

	// subscribe to events on the queue
	pubsub := rdb.Subscribe(ctx, "user.created")
	defer pubsub.Close()

	// listen for expired keys in the queue
	keyspaceSub := rdb.Subscribe(ctx, "__keyevent@0__:expired")
	defer keyspaceSub.Close()

	for {
		select {
		case msg := <-pubsub.Channel():
			fmt.Printf("Received message on channel '%s': %s\n", msg.Channel, msg.Payload)
		case msg := <-keyspaceSub.Channel():
			fmt.Printf("Received keyspace notification on channel '%s': %s\n", msg.Channel, msg.Payload)
		case <-ctx.Done():
			fmt.Println("Context cancelled, exiting subscriber.")
			return
		}
	}
}
