const MongoStore = require('connect-mongo');
console.log('MongoStore:', MongoStore);
console.log('MongoStore.create:', MongoStore.create);
console.log('MongoStore.default:', MongoStore.default);
if (MongoStore.default && MongoStore.default.create) {
    console.log('MongoStore.default.create:', MongoStore.default.create);
}
