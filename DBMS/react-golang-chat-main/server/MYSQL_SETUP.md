# After MySQL Installation

## Create the Database

Open MySQL Command Line Client (or MySQL Workbench) and run:

```sql
CREATE DATABASE chatdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Or use command line:
```bash
mysql -u root -p
# Enter your password (testpass)
# Then run:
CREATE DATABASE chatdb;
exit
```

## Update .env file

Make sure `server/.env` has the correct password:

```
MYSQL_DSN=root:testpass@tcp(localhost:3306)/chatdb?parseTime=true
```

(Replace `testpass` with whatever password you set during installation)

## Start the Server

```bash
cd /c/Users/jlabh/Downloads/DBMS/react-golang-chat-main/server
go run main.go
```

You should see:
```
Realtime Chat App v0.01
```

Then test: http://localhost:8080/messages
