INSERT INTO users (id, email, password, firstName, lastName, role, "isActive", createdAt, updatedAt) 
VALUES (gen_random_uuid(), 'bmrxoner@gmail.com', '$2b$10$YaEyF7P.yyRNjCn13Odo2.LEvW24TCODr4/DoYbeSJEaJiY4q16Ui', 'Business', 'Owner', 'BUSINESS_OWNER', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
