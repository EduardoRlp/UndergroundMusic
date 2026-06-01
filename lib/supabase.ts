import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://gpxssqthpimntclziatw.supabase.co'

const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdweHNzcXRocGltbnRjbHppYXR3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk0NTk3MzAsImV4cCI6MjA5NTAzNTczMH0.ubpTsGafjehD_XnpSc3Xo7Vo3d0K3dFhFHFnJoDU-CU'

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
)