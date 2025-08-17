"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Loader2, LogOut } from "lucide-react";
import * as Constants from "@/lib/prediction-constants";

const predictionFormSchema = z.object({
  Date_of_journey: z.string({ required_error: "Date of journey is required." }),
  Journey_day: z.enum(Constants.JOURNEY_DAY_OPTIONS, { required_error: "Journey day is required." }),
  Airline: z.enum(Constants.AIRLINE_OPTIONS, { required_error: "Airline is required." }),
  Class: z.enum(Constants.CLASS_OPTIONS, { required_error: "Class is required." }),
  Source: z.enum(Constants.SOURCE_OPTIONS, { required_error: "Source is required." }),
  Departure: z.enum(Constants.DEPARTURE_OPTIONS, { required_error: "Departure is required." }),
  Arrival: z.enum(Constants.ARRIVAL_OPTIONS, { required_error: "Arrival is required." }),
  Destination: z.enum(Constants.DESTINATION_OPTIONS, { required_error: "Destination is required." }),
  Duration_in_hours: z.coerce.number({ required_error: "Duration is required." }),
});

type PredictionFormValues = z.infer<typeof predictionFormSchema>;

export default function HomePage() {
  const { isLoggedIn, logout } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [prediction, setPrediction] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) {
      router.replace("/login");
    } else {
      setIsCheckingAuth(false);
    }
  }, [isLoggedIn, router]);

  const form = useForm<PredictionFormValues>({
    resolver: zodResolver(predictionFormSchema),
    defaultValues: {
      Duration_in_hours: Constants.DURATION_IN_HOURS_OPTIONS[0]
    }
  });

  async function onSubmit(data: PredictionFormValues) {
    setIsLoading(true);
    setPrediction(null);
    try {
      const response = await fetch("http://127.0.0.1:8000/api/predict/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "An error occurred during prediction.");
      }
      
      setPrediction(result.prediction);
      toast({
        title: "Prediction Successful",
        description: `Predicted fare is: ${result.prediction.toFixed(2)}`,
      });

    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Prediction Failed",
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  }

  if (isCheckingAuth) {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
            <Skeleton className="h-16 w-full max-w-4xl mb-4" />
            <Skeleton className="h-[600px] w-full max-w-4xl" />
        </div>
    );
  }

  return (
    <>
      <header className="bg-card/80 backdrop-blur-sm sticky top-0 z-10 border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-primary">FareFlight</h1>
            <Button variant="ghost" onClick={logout} size="icon">
              <LogOut className="h-5 w-5"/>
              <span className="sr-only">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl">Flight Fare Prediction Form</CardTitle>
            <CardDescription>Fill in the details below to predict the flight fare.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(Object.keys(predictionFormSchema.shape) as Array<keyof PredictionFormValues>).map((key) => {
                    const fieldName = key;
                    const optionsMap: { [key: string]: readonly any[] } = {
                        Date_of_journey: Constants.DATE_OF_JOURNEY_OPTIONS,
                        Journey_day: Constants.JOURNEY_DAY_OPTIONS,
                        Airline: Constants.AIRLINE_OPTIONS,
                        Class: Constants.CLASS_OPTIONS,
                        Source: Constants.SOURCE_OPTIONS,
                        Departure: Constants.DEPARTURE_OPTIONS,
                        Arrival: Constants.ARRIVAL_OPTIONS,
                        Destination: Constants.DESTINATION_OPTIONS,
                        Duration_in_hours: Constants.DURATION_IN_HOURS_OPTIONS,
                    };

                    return (
                        <FormField
                            key={fieldName}
                            control={form.control}
                            name={fieldName}
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>{fieldName.replace(/_/g, ' ')}</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={String(field.value)}>
                                <FormControl>
                                    <SelectTrigger>
                                    <SelectValue placeholder={`Select ${fieldName.replace(/_/g, ' ')}`} />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {optionsMap[fieldName].map((option) => (
                                    <SelectItem key={String(option)} value={String(option)}>
                                        {String(option)}
                                    </SelectItem>
                                    ))}
                                </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    )
                  })}
                </div>
                <Button type="submit" disabled={isLoading} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Predicting...
                    </>
                  ) : (
                    "Predict Fare"
                  )}
                </Button>
              </form>
            </Form>

            {prediction !== null && (
                 <Card className="mt-8 border-primary bg-primary/10">
                    <CardHeader>
                        <CardTitle className="text-primary">Prediction Result</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold text-center">
                            ₹ {prediction.toFixed(2)}
                        </p>
                    </CardContent>
                </Card>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
