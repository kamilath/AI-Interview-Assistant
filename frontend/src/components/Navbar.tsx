import { Link, useLocation } from 'react-router-dom'
import { Brain, FileText, Upload, BarChart3, Video, Trophy, Clock, BookOpen } from 'lucide-react'
import { cn } from '@/utils/cn'

const navigation = [
  { name: 'Home', href: '/', icon: Brain },
  { name: 'Upload', href: '/upload', icon: Upload },
  { name: 'Analysis', href: '/analysis', icon: BarChart3 },
  { name: 'Interview', href: '/interview', icon: Video },
  { name: 'Preparation', href: '/preparation', icon: BookOpen },
  { name: 'History', href: '/history', icon: Clock },
  { name: 'Results', href: '/results', icon: Trophy },
]

export function Navbar() {
  const location = useLocation()

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <Brain className="h-8 w-8 text-primary" />
              <span className="ml-2 text-xl font-bold text-gray-900">AI Interview Assistant</span>
            </div>
            <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
              {navigation.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.href
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={cn(
                      'inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium',
                      isActive
                        ? 'border-primary text-primary'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                    )}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {item.name}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
