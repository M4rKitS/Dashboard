CREATE TABLE `comentarios` (
	`id` text PRIMARY KEY NOT NULL,
	`proyecto_id` text NOT NULL,
	`texto` text NOT NULL,
	`creado_en` text NOT NULL,
	FOREIGN KEY (`proyecto_id`) REFERENCES `proyectos`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `eventos` (
	`id` text PRIMARY KEY NOT NULL,
	`titulo` text NOT NULL,
	`fecha` text NOT NULL,
	`hora` text,
	`hora_fin` text,
	`tipo` text DEFAULT 'otro' NOT NULL,
	`nota` text,
	`proyecto_id` text,
	FOREIGN KEY (`proyecto_id`) REFERENCES `proyectos`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`puntuacion` integer,
	`nombre` text NOT NULL,
	`telefono` text,
	`ciudad` text,
	`provincia` text,
	`estado_web` text,
	`web` text,
	`valoracion` real,
	`resenas` integer,
	`sector` text,
	`tipo` text,
	`cadena` text,
	`resumen` text,
	`angulo_venta` text,
	`maps` text,
	`contacto` text DEFAULT 'nuevo' NOT NULL,
	`notas` text
);
--> statement-breakpoint
CREATE TABLE `recordatorios` (
	`id` text PRIMARY KEY NOT NULL,
	`titulo` text NOT NULL,
	`fecha` text NOT NULL,
	`hora` text,
	`repeticion` text DEFAULT 'ninguna' NOT NULL,
	`hecho` integer DEFAULT false NOT NULL,
	`nota` text,
	`proyecto_id` text,
	FOREIGN KEY (`proyecto_id`) REFERENCES `proyectos`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `sistemas` (
	`id` text PRIMARY KEY NOT NULL,
	`titulo` text NOT NULL,
	`contenido` text,
	`orden` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
INSERT INTO sistemas (id, titulo, contenido, orden) VALUES
  ('web-y-presencia', 'Web y presencia', NULL, 0),
  ('copias-de-seguridad', 'Copias de seguridad', NULL, 1),
  ('proyectos-propios', 'Proyectos propios', NULL, 2),
  ('separacion-de-datos', 'Separación de datos', NULL, 3);
