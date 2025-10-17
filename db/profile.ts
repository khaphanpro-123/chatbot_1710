import { supabase } from "@/lib/supabase/browser-client"
import { TablesInsert, TablesUpdate } from "@/supabase/types"

// 🟢 Lấy 1 profile theo user_id
export const getProfileByUserId = async (userId: string) => {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .limit(1)

  if (error) throw new Error(error.message)
  if (!data || data.length === 0) {
    throw new Error("No profile found for this user.")
  }

  return data[0]
}

// 🟢 Lấy tất cả profile có cùng user_id (nếu cần)
export const getProfilesByUserId = async (userId: string) => {
  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)

  if (error) throw new Error(error.message)
  return profiles ?? []
}

// 🟢 Tạo mới 1 profile
export const createProfile = async (profile: TablesInsert<"profiles">) => {
  const { data, error } = await supabase
    .from("profiles")
    .insert([profile])
    .select("*")
    .limit(1)

  if (error) throw new Error(error.message)
  return data?.[0]
}

// 🟢 Cập nhật profile
export const updateProfile = async (
  profileId: string,
  profile: TablesUpdate<"profiles">
) => {
  const { data, error } = await supabase
    .from("profiles")
    .update(profile)
    .eq("id", profileId)
    .select("*")
    .limit(1)

  if (error) throw new Error(error.message)
  return data?.[0]
}

// 🟢 Xóa profile
export const deleteProfile = async (profileId: string) => {
  const { error } = await supabase
    .from("profiles")
    .delete()
    .eq("id", profileId)

  if (error) throw new Error(error.message)
  return true
}
