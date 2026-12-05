CREATE TABLE "caught_our_eye" (
	"game_id" integer PRIMARY KEY NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "game_of_the_moment" (
	"id" serial PRIMARY KEY NOT NULL,
	"game_id" integer NOT NULL,
	"blurb" text,
	"picked_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "caught_our_eye" ADD CONSTRAINT "caught_our_eye_game_id_games_igdb_id_fk" FOREIGN KEY ("game_id") REFERENCES "public"."games"("igdb_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "game_of_the_moment" ADD CONSTRAINT "game_of_the_moment_game_id_games_igdb_id_fk" FOREIGN KEY ("game_id") REFERENCES "public"."games"("igdb_id") ON DELETE no action ON UPDATE no action;