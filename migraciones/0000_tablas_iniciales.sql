CREATE TABLE `ajustes` (
	`clave` text PRIMARY KEY NOT NULL,
	`valor` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `proyectos` (
	`id` text PRIMARY KEY NOT NULL,
	`nombre` text NOT NULL,
	`tipo` text NOT NULL,
	`estado` text,
	`lugar` text,
	`demo` text,
	`stack` text,
	`repo` text,
	`carpeta` text,
	`ultima_actividad` text
);
--> statement-breakpoint
CREATE TABLE `tareas` (
	`id` text PRIMARY KEY NOT NULL,
	`titulo` text NOT NULL,
	`contexto` text,
	`hecha` integer DEFAULT false NOT NULL,
	`orden` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tarjetas` (
	`id` text PRIMARY KEY NOT NULL,
	`nombre` text NOT NULL,
	`lugar` text,
	`categoria` text NOT NULL,
	`etapa` text NOT NULL,
	`nota` text,
	`siguiente` text,
	`fecha_siguiente` text,
	`en_pausa` integer DEFAULT false NOT NULL,
	`proyecto_id` text,
	`orden` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`proyecto_id`) REFERENCES `proyectos`(`id`) ON UPDATE no action ON DELETE no action
);
