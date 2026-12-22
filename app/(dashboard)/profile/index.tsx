"use client";

import { useMemo } from "react";

import { useAuthUser, useUpdateAuthUser } from "@/src/components/auth/shield";

import { Form } from "@/src/components/form/form";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";

import { createProfileFields, changePasswordFields } from "./inputs";

import { createProfileSchema, changePasswordSchema } from "./schema";

import { updateProfileRequest, changePasswordRequest } from "./requests";

import type { ProfileFormInput, ChangePasswordFormInput } from "./schema";

/* -------------------------------------------------------------------------- */
/* PROFILE CONTENT                                                            */
/* -------------------------------------------------------------------------- */

function ProfileContent() {
  const user = useAuthUser();
  const updateAuthUser = useUpdateAuthUser();

  const isCoach = user?.role === "coach";

  const profileSchema = useMemo(() => createProfileSchema(isCoach), [isCoach]);

  const profileFields = useMemo(
    () => createProfileFields(user?.image_url),
    [user?.image_url]
  );

  const profileDefaults: ProfileFormInput = {
    name: user?.name ?? "",
    email: user?.email ?? "",
    firstname: user?.coach?.firstname ?? "",
    lastname: user?.coach?.lastname ?? "",
    phone_number: user?.coach?.phone_number ?? "",
    gender: user?.coach?.gender ?? "",
    image: null,
    remove_image: false
  };

  const passwordDefaults: ChangePasswordFormInput = {
    current_password: "",
    new_password: "",
    new_password_confirmation: ""
  };

  const handleProfileSubmit = async (values: ProfileFormInput) => {
    const result = await updateProfileRequest(values, isCoach);

    if (!result.success || !result.data) {
      return result;
    }

    const updatedImageUrl = result.data.image_url ?? user?.image_url ?? null;

    updateAuthUser({
      name: result.data.name,
      email: result.data.email,
      image_url: updatedImageUrl,
      ...(result.data.coach
        ? {
            coach: {
              ...user?.coach,
              ...result.data.coach
            }
          }
        : {})
    });

    return result;
  };

  const handlePasswordSubmit = (values: ChangePasswordFormInput) =>
    changePasswordRequest(values);

  return (
    <div className="grid gap-6 px-4 py-6">
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Update Profile
        </h2>
      </div>

      {/* Personal information */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>

        <CardContent>
          <Form
            schema={profileSchema}
            fields={profileFields}
            defaultValues={profileDefaults}
            onSubmit={handleProfileSubmit}
            showSubmitButton={false}
            fieldsClassName="grid grid-cols-1 gap-6 md:grid-cols-3"
            containerClassName="contents"
          >
            <div className="flex justify-end pt-4 md:col-span-2">
              <Button type="submit">Save Changes</Button>
            </div>
          </Form>
        </CardContent>
      </Card>

      {/* Change password */}
      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
        </CardHeader>

        <CardContent>
          <Form
            schema={changePasswordSchema}
            fields={changePasswordFields}
            defaultValues={passwordDefaults}
            onSubmit={handlePasswordSubmit}
            showSubmitButton={false}
            fieldsClassName="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <div className="flex justify-end pt-4">
              <Button type="submit">Update Password</Button>
            </div>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Profile() {
  return <ProfileContent />;
}
