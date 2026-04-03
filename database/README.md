Import [schema.sql](/Users/marki/OneDrive/1MyCodingExperience/Client%20Sites/word-on-the-street/database/schema.sql) into the MySQL database you create in CyberPanel.

After that, fill your credentials in [db.php](/Users/marki/OneDrive/1MyCodingExperience/Client%20Sites/word-on-the-street/api/db.php):

- `$dbHost`
- `$dbName`
- `$dbUser`
- `$dbPass`

This only sets up the database structure and connection file. The current site is still front-end driven until API endpoints are added.
