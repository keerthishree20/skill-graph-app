import React from 'react';
import { Target, BookOpen, Users, AlertCircle, CheckCircle2, ExternalLink, Sparkles } from 'lucide-react';

export default function Dashboard({ gapData, peerData, loading, error }) {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-slate-400 gap-3">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
        <span>Traversing CognoDB graph paths...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-950/50 border border-red-800 rounded-xl text-red-300 flex items-center gap-3">
        <AlertCircle className="w-5 h-5 flex-shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  const missingSkills = gapData?.missing_skills || [];
  const peerSkills = peerData?.recommended_skills || [];

  return (
    <div className="space-y-8">
      {/* Skill Gap & Course Recommendations Section */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Target className="w-5 h-5 text-purple-400" />
          <h2 className="text-xl font-bold text-slate-100">4-Hop Skill Gap Analysis & Recommended Courses</h2>
        </div>

        {missingSkills.length === 0 ? (
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl text-center text-slate-400">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            No skill gaps found! The candidate meets all required skills for this role.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {missingSkills.map((item, idx) => (
              <div key={idx} className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-4 hover:border-slate-700 transition">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300">
                      {item.category}
                    </span>
                    <h3 className="text-lg font-bold text-slate-100 mt-2">{item.missingSkill}</h3>
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    item.importance === 'Must-Have' 
                      ? 'bg-rose-950 text-rose-300 border border-rose-800' 
                      : 'bg-amber-950 text-amber-300 border border-amber-800'
                  }`}>
                    {item.importance}
                  </span>
                </div>

                {/* Courses */}
                <div className="pt-2 border-t border-slate-800 space-y-2">
                  <div className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-amber-400" /> Recommended Courses:
                  </div>
                  {item.recommendedCourses && item.recommendedCourses.length > 0 ? (
                    item.recommendedCourses.map((course) => (
                      <a
                        key={course.id}
                        href={course.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between p-2.5 bg-slate-950 hover:bg-slate-800 rounded-lg border border-slate-800/80 text-xs text-slate-200 transition group"
                      >
                        <div>
                          <p className="font-semibold text-amber-300 group-hover:underline">{course.title}</p>
                          <p className="text-slate-500 text-[11px]">{course.platform}</p>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-200" />
                      </a>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 italic">No courses mapped yet for this skill.</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Peer Skill Collaborative Recommendations */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-bold text-slate-100">3-Hop Peer Skill Insights</h2>
          <span className="text-xs text-slate-500">(People with similar skills also learned these)</span>
        </div>

        {peerSkills.length === 0 ? (
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-500">
            No peer recommendations found for this profile.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {peerSkills.map((skill, idx) => (
              <div key={idx} className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl flex justify-between items-center">
                <div>
                  <p className="font-semibold text-slate-200 text-sm">{skill.recommendedSkill}</p>
                  <p className="text-xs text-slate-500">{skill.category}</p>
                </div>
                <div className="flex items-center gap-1 bg-emerald-950/60 border border-emerald-800/50 text-emerald-300 text-xs px-2.5 py-1 rounded-full font-medium">
                  <Users className="w-3 h-3" />
                  <span>{skill.peerFrequency} peer{skill.peerFrequency > 1 ? 's' : ''}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}