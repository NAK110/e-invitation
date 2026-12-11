-- CreateTable
CREATE TABLE "guests" (
    "id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "name_key" VARCHAR(120) NOT NULL,
    "is_walk_in" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "guests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "responses" (
    "guest_id" UUID NOT NULL,
    "attending" BOOLEAN NOT NULL,
    "dietary_note" VARCHAR(300),
    "wish" VARCHAR(1000),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "responses_pkey" PRIMARY KEY ("guest_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "guests_name_key_key" ON "guests"("name_key");

-- CreateIndex
CREATE INDEX "responses_attending_idx" ON "responses"("attending");

-- AddForeignKey
ALTER TABLE "responses" ADD CONSTRAINT "responses_guest_id_fkey" FOREIGN KEY ("guest_id") REFERENCES "guests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
