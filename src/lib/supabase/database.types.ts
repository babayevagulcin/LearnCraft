// Generated from the local migrations. Run npm run db:types to update.
export type Json = string | number | boolean | null | Json[] | { [key: string]: Json | undefined };

export type Database = {
  public: {
    Tables: {
      applications: {
        Row: {
          id: string;
          listing_id: string;
          applicant_id: string;
          message: string | null;
          consent_to_share: boolean;
          status: Database["public"]["Enums"]["application_status"];
          created_at: string;
        };
        Insert: {
          id?: string;
          listing_id: string;
          applicant_id?: string;
          message?: string | null;
          consent_to_share?: boolean;
          status?: Database["public"]["Enums"]["application_status"];
          created_at?: string;
        };
        Update: {
          id?: string;
          listing_id?: string;
          applicant_id?: string;
          message?: string | null;
          consent_to_share?: boolean;
          status?: Database["public"]["Enums"]["application_status"];
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "applications_applicant_id_fkey";
            columns: ["applicant_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "applications_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
        ];
      };
      categories: {
        Row: {
          id: string;
          slug: string;
          name_az: string;
          name_en: string | null;
          description_az: string | null;
          description_en: string | null;
          asset_path: string | null;
          show_on_home: boolean;
        };
        Insert: {
          id: string;
          slug: string;
          name_az: string;
          name_en?: string | null;
          description_az?: string | null;
          description_en?: string | null;
          asset_path?: string | null;
          show_on_home?: boolean;
        };
        Update: {
          id?: string;
          slug?: string;
          name_az?: string;
          name_en?: string | null;
          description_az?: string | null;
          description_en?: string | null;
          asset_path?: string | null;
          show_on_home?: boolean;
        };
        Relationships: [];
      };
      cities: {
        Row: {
          slug: string;
          name_az: string;
          name_en: string | null;
        };
        Insert: {
          slug: string;
          name_az: string;
          name_en?: string | null;
        };
        Update: {
          slug?: string;
          name_az?: string;
          name_en?: string | null;
        };
        Relationships: [];
      };
      favorites: {
        Row: {
          profile_id: string;
          listing_id: string;
          created_at: string;
        };
        Insert: {
          profile_id?: string;
          listing_id: string;
          created_at?: string;
        };
        Update: {
          profile_id?: string;
          listing_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "favorites_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "favorites_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      instructor_applications: {
        Row: {
          id: string;
          applicant_id: string;
          kind: Database["public"]["Enums"]["instructor_kind"];
          proposed_name: string;
          statement: string;
          status: Database["public"]["Enums"]["review_status"];
          created_at: string;
          moderation_feedback: string | null;
        };
        Insert: {
          id?: string;
          applicant_id?: string;
          kind: Database["public"]["Enums"]["instructor_kind"];
          proposed_name: string;
          statement: string;
          status?: Database["public"]["Enums"]["review_status"];
          created_at?: string;
          moderation_feedback?: string | null;
        };
        Update: {
          id?: string;
          applicant_id?: string;
          kind?: Database["public"]["Enums"]["instructor_kind"];
          proposed_name?: string;
          statement?: string;
          status?: Database["public"]["Enums"]["review_status"];
          created_at?: string;
          moderation_feedback?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "instructor_applications_applicant_id_fkey";
            columns: ["applicant_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      instructors: {
        Row: {
          id: string;
          owner_id: string;
          slug: string;
          kind: Database["public"]["Enums"]["instructor_kind"];
          name: string;
          bio_az: string;
          bio_en: string | null;
          city_slug: string | null;
          category_id: string | null;
          portrait_path: string | null;
          status: Database["public"]["Enums"]["review_status"];
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          slug: string;
          kind: Database["public"]["Enums"]["instructor_kind"];
          name: string;
          bio_az: string;
          bio_en?: string | null;
          city_slug?: string | null;
          category_id?: string | null;
          portrait_path?: string | null;
          status?: Database["public"]["Enums"]["review_status"];
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          slug?: string;
          kind?: Database["public"]["Enums"]["instructor_kind"];
          name?: string;
          bio_az?: string;
          bio_en?: string | null;
          city_slug?: string | null;
          category_id?: string | null;
          portrait_path?: string | null;
          status?: Database["public"]["Enums"]["review_status"];
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "instructors_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "instructors_city_slug_fkey";
            columns: ["city_slug"];
            isOneToOne: false;
            referencedRelation: "cities";
            referencedColumns: ["slug"];
          },
          {
            foreignKeyName: "instructors_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      listing_images: {
        Row: {
          id: string;
          listing_id: string;
          object_path: string | null;
          asset_path: string | null;
          alt_az: string;
          alt_en: string | null;
          position: number;
        };
        Insert: {
          id?: string;
          listing_id: string;
          object_path?: string | null;
          asset_path?: string | null;
          alt_az: string;
          alt_en?: string | null;
          position?: number;
        };
        Update: {
          id?: string;
          listing_id?: string;
          object_path?: string | null;
          asset_path?: string | null;
          alt_az?: string;
          alt_en?: string | null;
          position?: number;
        };
        Relationships: [
          {
            foreignKeyName: "listing_images_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
        ];
      };
      listing_schedules: {
        Row: {
          id: string;
          listing_id: string;
          starts_at: string;
          ends_at: string;
          timezone: string;
        };
        Insert: {
          id?: string;
          listing_id: string;
          starts_at: string;
          ends_at: string;
          timezone?: string;
        };
        Update: {
          id?: string;
          listing_id?: string;
          starts_at?: string;
          ends_at?: string;
          timezone?: string;
        };
        Relationships: [
          {
            foreignKeyName: "listing_schedules_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
        ];
      };
      listing_translations: {
        Row: {
          listing_id: string;
          locale: string;
          title: string;
          summary: string;
          description: string;
          curriculum: Json;
          learning_outcomes: string[];
          prerequisites: string | null;
          materials: string | null;
          audience: string | null;
          equipment: string | null;
        };
        Insert: {
          listing_id: string;
          locale: string;
          title: string;
          summary: string;
          description: string;
          curriculum?: Json;
          learning_outcomes?: string[];
          prerequisites?: string | null;
          materials?: string | null;
          audience?: string | null;
          equipment?: string | null;
        };
        Update: {
          listing_id?: string;
          locale?: string;
          title?: string;
          summary?: string;
          description?: string;
          curriculum?: Json;
          learning_outcomes?: string[];
          prerequisites?: string | null;
          materials?: string | null;
          audience?: string | null;
          equipment?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "listing_translations_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
        ];
      };
      listings: {
        Row: {
          id: string;
          slug: string;
          kind: Database["public"]["Enums"]["listing_kind"];
          instructor_id: string;
          category_id: string;
          subcategory_id: string | null;
          city_slug: string | null;
          venue: string | null;
          format: Database["public"]["Enums"]["delivery_format"];
          level: Database["public"]["Enums"]["skill_level"];
          languages: string[];
          price_azn: number;
          capacity: number | null;
          duration_weeks: number | null;
          status: Database["public"]["Enums"]["listing_status"];
          published_at: string | null;
          created_at: string;
          moderation_feedback: string | null;
        };
        Insert: {
          id?: string;
          slug: string;
          kind: Database["public"]["Enums"]["listing_kind"];
          instructor_id: string;
          category_id: string;
          subcategory_id?: string | null;
          city_slug?: string | null;
          venue?: string | null;
          format: Database["public"]["Enums"]["delivery_format"];
          level: Database["public"]["Enums"]["skill_level"];
          languages?: string[];
          price_azn: number;
          capacity?: number | null;
          duration_weeks?: number | null;
          status?: Database["public"]["Enums"]["listing_status"];
          published_at?: string | null;
          created_at?: string;
          moderation_feedback?: string | null;
        };
        Update: {
          id?: string;
          slug?: string;
          kind?: Database["public"]["Enums"]["listing_kind"];
          instructor_id?: string;
          category_id?: string;
          subcategory_id?: string | null;
          city_slug?: string | null;
          venue?: string | null;
          format?: Database["public"]["Enums"]["delivery_format"];
          level?: Database["public"]["Enums"]["skill_level"];
          languages?: string[];
          price_azn?: number;
          capacity?: number | null;
          duration_weeks?: number | null;
          status?: Database["public"]["Enums"]["listing_status"];
          published_at?: string | null;
          created_at?: string;
          moderation_feedback?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "listings_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "listings_category_id_subcategory_id_fkey";
            columns: ["category_id","subcategory_id"];
            isOneToOne: false;
            referencedRelation: "subcategories";
            referencedColumns: ["category_id","id"];
          },
          {
            foreignKeyName: "listings_city_slug_fkey";
            columns: ["city_slug"];
            isOneToOne: false;
            referencedRelation: "cities";
            referencedColumns: ["slug"];
          },
          {
            foreignKeyName: "listings_instructor_id_fkey";
            columns: ["instructor_id"];
            isOneToOne: false;
            referencedRelation: "instructors";
            referencedColumns: ["id"];
          },
        ];
      };
      moderation_logs: {
        Row: {
          id: string;
          actor_id: string | null;
          entity_type: string;
          entity_id: string | null;
          from_status: string;
          to_status: string;
          created_at: string;
          notes: string | null;
          entity_key: string | null;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          entity_type: string;
          entity_id?: string | null;
          from_status: string;
          to_status: string;
          created_at?: string;
          notes?: string | null;
          entity_key?: string | null;
        };
        Update: {
          id?: string;
          actor_id?: string | null;
          entity_type?: string;
          entity_id?: string | null;
          from_status?: string;
          to_status?: string;
          created_at?: string;
          notes?: string | null;
          entity_key?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "moderation_logs_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          id: string;
          recipient_id: string;
          listing_id: string | null;
          kind: string;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          recipient_id: string;
          listing_id?: string | null;
          kind: string;
          read_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          recipient_id?: string;
          listing_id?: string | null;
          kind?: string;
          read_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_recipient_id_fkey";
            columns: ["recipient_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      platform_settings: {
        Row: {
          id: string;
          training_applications: boolean;
          instructor_applications: boolean;
          updated_at: string;
        };
        Insert: {
          id?: string;
          training_applications?: boolean;
          instructor_applications?: boolean;
          updated_at?: string;
        };
        Update: {
          id?: string;
          training_applications?: boolean;
          instructor_applications?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      profile_contacts: {
        Row: {
          profile_id: string;
          email: string | null;
          phone: string | null;
        };
        Insert: {
          profile_id: string;
          email?: string | null;
          phone?: string | null;
        };
        Update: {
          profile_id?: string;
          email?: string | null;
          phone?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "profile_contacts_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          id: string;
          display_name: string;
          locale: string;
          created_at: string;
        };
        Insert: {
          id: string;
          display_name?: string;
          locale?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string;
          locale?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string;
          listing_id: string;
          reason: string;
          status: Database["public"]["Enums"]["report_status"];
          created_at: string;
          moderation_feedback: string | null;
        };
        Insert: {
          id?: string;
          reporter_id?: string;
          listing_id: string;
          reason: string;
          status?: Database["public"]["Enums"]["report_status"];
          created_at?: string;
          moderation_feedback?: string | null;
        };
        Update: {
          id?: string;
          reporter_id?: string;
          listing_id?: string;
          reason?: string;
          status?: Database["public"]["Enums"]["report_status"];
          created_at?: string;
          moderation_feedback?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "reports_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      roles: {
        Row: {
          profile_id: string;
          role: Database["public"]["Enums"]["member_role"];
        };
        Insert: {
          profile_id: string;
          role: Database["public"]["Enums"]["member_role"];
        };
        Update: {
          profile_id?: string;
          role?: Database["public"]["Enums"]["member_role"];
        };
        Relationships: [
          {
            foreignKeyName: "roles_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      subcategories: {
        Row: {
          id: string;
          category_id: string;
          slug: string;
          name_az: string;
          name_en: string | null;
        };
        Insert: {
          id: string;
          category_id: string;
          slug: string;
          name_az: string;
          name_en?: string | null;
        };
        Update: {
          id?: string;
          category_id?: string;
          slug?: string;
          name_az?: string;
          name_en?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "subcategories_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<never, never>;
    Functions: {
      admin_dashboard: {
        Args: {
          p_section: string;
          p_query: string;
          p_status: string;
          p_sort: string;
          p_page: number;
          p_locale: string;
          p_kind?: string | null;
        };
        Returns: {
          result: Json;
        }[];
      };
      admin_manage: {
        Args: {
          p_operation: string;
          p_data: Json;
        };
        Returns: {
          saved: boolean;
        }[];
      };
      browse_catalog: {
        Args: {
          p_locale?: string | null;
          p_query?: string | null;
          p_kind?: Database["public"]["Enums"]["listing_kind"] | null;
          p_category?: string | null;
          p_subcategory?: string | null;
          p_city?: string | null;
          p_format?: Database["public"]["Enums"]["delivery_format"] | null;
          p_level?: Database["public"]["Enums"]["skill_level"] | null;
          p_language?: string | null;
          p_instructor_kind?: Database["public"]["Enums"]["instructor_kind"] | null;
          p_min_price?: number | null;
          p_max_price?: number | null;
          p_starts_from?: string | null;
          p_starts_before?: string | null;
          p_available_only?: boolean | null;
          p_sort?: string | null;
          p_limit?: number | null;
          p_offset?: number | null;
          p_fully_booked?: boolean | null;
          p_completed_before?: string | null;
          p_slug?: string | null;
        };
        Returns: {
          id: string;
          slug: string;
          kind: Database["public"]["Enums"]["listing_kind"];
          title: string;
          summary: string;
          content_locale: string;
          category_id: string;
          category_slug: string;
          subcategory_id: string | null;
          city_slug: string | null;
          venue: string | null;
          format: Database["public"]["Enums"]["delivery_format"];
          level: Database["public"]["Enums"]["skill_level"];
          languages: string[];
          price_azn: number;
          duration_weeks: number | null;
          instructor_slug: string;
          instructor_name: string;
          instructor_kind: Database["public"]["Enums"]["instructor_kind"];
          starts_at: string | null;
          duration_minutes: number | null;
          available_places: number | null;
          published_at: string;
          image_path: string | null;
          image_is_storage: boolean;
          image_alt: string | null;
          total_count: number;
        }[];
      };
      catalog_category_counts: {
        Args: Record<PropertyKey, never>;
        Returns: {
          category_id: string;
          total: number;
        }[];
      };
      catalog_statistics: {
        Args: Record<PropertyKey, never>;
        Returns: {
          courses: number;
          workshops: number;
          instructors: number;
          categories: number;
          learners: number;
        }[];
      };
      review_instructor_application: {
        Args: {
          p_id: string;
          p_decision: Database["public"]["Enums"]["review_status"];
          p_feedback: string;
        };
        Returns: {
          reviewed: boolean;
        }[];
      };
      review_training_listing: {
        Args: {
          p_id: string;
          p_decision: Database["public"]["Enums"]["review_status"];
          p_feedback: string;
        };
        Returns: {
          reviewed: boolean;
        }[];
      };
      save_instructor_listing: {
        Args: {
          p_instructor: string;
          p_listing: Json;
          p_copy: Json;
          p_schedule: Json;
          p_id?: string | null;
        };
        Returns: {
          listing_id: string;
        }[];
      };
      save_learner_profile: {
        Args: {
          p_name: string;
          p_email: string;
          p_phone: string;
        };
        Returns: {
          saved: boolean;
        }[];
      };
      submit_training_application: {
        Args: {
          p_listing_id: string;
          p_name: string;
          p_email: string;
          p_phone: string;
          p_message: string;
          p_consent: boolean;
        };
        Returns: {
          application_id: string;
        }[];
      };
    };
    Enums: {
      application_status: "pending" | "accepted" | "rejected" | "withdrawn";
      delivery_format: "inPerson" | "liveOnline";
      instructor_kind: "individual" | "center";
      listing_kind: "course" | "workshop";
      listing_status: "draft" | "in_review" | "published" | "archived" | "rejected";
      member_role: "learner" | "instructor" | "moderator" | "admin";
      report_status: "open" | "reviewing" | "resolved" | "dismissed";
      review_status: "pending" | "approved" | "rejected";
      skill_level: "beginner" | "intermediate" | "advanced" | "allLevels";
    };
    CompositeTypes: Record<never, never>;
  };
};
