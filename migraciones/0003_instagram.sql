CREATE TABLE `instagram_decisiones` (
	`decision_id` text PRIMARY KEY NOT NULL,
	`respuesta` text,
	`resuelta` integer DEFAULT false NOT NULL,
	`actualizado` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `instagram_resultados` (
	`pieza_id` text PRIMARY KEY NOT NULL,
	`visualizaciones` integer,
	`guardados` integer,
	`compartidos` integer,
	`mensajes` integer,
	`seguidores` integer,
	`actualizado` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `instagram_tareas` (
	`tarea_id` text PRIMARY KEY NOT NULL,
	`hecha` integer DEFAULT false NOT NULL,
	`actualizado` text NOT NULL
);
