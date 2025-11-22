/* eslint-disable max-len */
/* eslint-disable require-jsdoc */
import {initializeApp, firestore} from "firebase-admin";

interface UserProfile {
    displayName: string
    statusMessage: string | undefined
    userId: string
    pictureUrl: string | undefined
    allowNotification: boolean
}

class DB {
  private converter = <T>() => ({
    toFirestore: (data: Partial<T>) => data,
    fromFirestore: (snap: FirebaseFirestore.QueryDocumentSnapshot) => snap.data() as T,
  });

  private dataPoint = <T>(collectionPath: string) => firestore().collection(collectionPath).withConverter(this.converter());

  private db: {
        users: firestore.CollectionReference<UserProfile>
    };

  constructor() {
    initializeApp({});
    this.db = {
      users: this.dataPoint<UserProfile>("users"),
    };
  }

  public getUser = async (id: string) => {
    const userDoc = await this.db.users.doc(id).get();
    return userDoc.data();
  };

  public deleteUser = async (id: string) => {
    await this.db.users.doc(id).delete();
    return true;
  };

  public createUser = async (userProfile: UserProfile) => {
    const isExist = await this.getUser(userProfile.userId);
    if (!isExist) {
      await this.db.users.doc(userProfile.userId).create(userProfile);
    }
  };

  public updateUser = async (id: string, allowNotification: boolean) => {
    await this.db.users.doc(id).set({
      allowNotification,
    }, {merge: true});
  };
}

export default DB;
