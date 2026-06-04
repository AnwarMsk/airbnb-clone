import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  avatarUrl?: string;
  joinedAt: Date;
  isHost: boolean;
  hostProfile?: {
    superhost: boolean;
    responseRate: number;
    bio: string;
  };
}

const UserSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, select: false },
  avatarUrl: { 
    type: String, 
    default: "/default-avatar.svg" 
  },
  joinedAt: { type: Date, default: Date.now },
  isHost: { type: Boolean, default: false },
  hostProfile: {
    superhost: { type: Boolean, default: false },
    responseRate: { type: Number, default: 100 },
    bio: { type: String }
  }
}, { timestamps: true });

// Propagate profile updates to hosted Listings automatically
UserSchema.post("save", async function(this: any) {
  if (this.isModified("name") || this.isModified("avatarUrl")) {
    const Listing = mongoose.model("Listing");
    await Listing.updateMany(
      { "host.id": this._id },
      {
        $set: {
          "host.name": this.name,
          "host.avatarUrl": this.avatarUrl
        }
      }
    );
  }
});

// Prevent hot-reload caching errors in development by clearing cached model
if (process.env.NODE_ENV === "development") {
  delete mongoose.models.User;
}

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
