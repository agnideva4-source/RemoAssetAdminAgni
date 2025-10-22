"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

// Static credentials for demo
const STATIC_EMAIL = "admin@demo.com";
const STATIC_PASSWORD = "demo123";

const signInSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

type SignInFormData = z.infer<typeof signInSchema>;

export default function SignInFormFields() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check for error parameter (when accessing dashboard directly)
    const error = searchParams.get("error");
    if (error === "unauthorized") {
      toast.error("Please sign in to access the admin dashboard.");
    }
  }, [searchParams]);

  const signInForm = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    mode: "onSubmit",
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSignIn = async (data: SignInFormData) => {
    try {
      setIsLoading(true);

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Check static credentials
      if (data.email === STATIC_EMAIL && data.password === STATIC_PASSWORD) {
        // Set session authentication
        sessionStorage.setItem("adminAuth", "true");

        toast.success("Welcome back! You are now signed in.");
        router.push("/dashboard?auth=valid");
      } else {
        toast.error("Invalid email or password. Please try again.");
      }
    } catch (error) {
      toast.error("Sign in failed. Please try again.");
      console.error("Sign in error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-[20px] leading-[28px] font-bold text-primary-dark mb-2">
          Welcome back
        </h1>
        <p className="text-gray-graphite text-[16px] leading-[24px]">
          Sign in to your account to continue
        </p>
      </div>

      <Form {...signInForm}>
        <form
          onSubmit={signInForm.handleSubmit(onSignIn)}
          className="space-y-6"
        >
          <FormField
            control={signInForm.control}
            name="email"
            render={({
              field,
            }: {
              field: {
                value: string;
                onChange: (value: string) => void;
                onBlur: () => void;
              };
            }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Work email
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="email"
                    placeholder="Enter your work email"
                    className="h-12"
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={signInForm.control}
            name="password"
            render={({
              field,
            }: {
              field: {
                value: string;
                onChange: (value: string) => void;
                onBlur: () => void;
              };
            }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">
                  Password
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="password"
                    placeholder="Enter your password"
                    className="h-12"
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex items-center justify-between">
            <FormField
              control={signInForm.control}
              name="rememberMe"
              render={({
                field,
              }: {
                field: {
                  value: boolean;
                  onChange: (value: boolean) => void;
                  onBlur: () => void;
                };
              }) => (
                <FormItem className="flex items-center space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value || false}
                      onCheckedChange={(checked: boolean) =>
                        field.onChange(checked === true)
                      }
                    />
                  </FormControl>
                  <FormLabel className="text-[13px] leading-[20px] font-normal text-primary-dark">
                    Remember me
                  </FormLabel>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="text-sm">
              <Link
                href="#"
                className="font-medium text-primary-orange hover:text-action-hover"
              >
                Forgot your password?
              </Link>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-[56px] rounded-xl bg-primary-orange hover:bg-action-hover text-white font-semibold"
            disabled={isLoading}
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
