import { useEffect, useState } from 'react';
import { Loader2, CheckCircle, XCircle, Github, FileText, MessageCircle, RefreshCw } from 'lucide-react';
import { getIntegrationStatus, syncNotion, syncGithub } from '../services/api';
import type { IntegrationStatus } from '../types';
import { formatDistanceToNow } from 'date-fns';

export default function IntegrationsPage() {
  const [status, setStatus] = useState<IntegrationStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [syncingNotion, setSyncingNotion] = useState(false);
  const [syncingGithub, setSyncingGithub] = useState(false);

  // Config states
  const [notionApiKey, setNotionApiKey] = useState('');
  const [notionDatabaseId, setNotionDatabaseId] = useState('');
  const [githubRepoUrl, setGithubRepoUrl] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [wechatWebhook, setWechatWebhook] = useState('');

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      const data = await getIntegrationStatus();
      setStatus(data);
    } catch (error) {
      console.error('Failed to load integration status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncNotion = async () => {
    setSyncingNotion(true);
    try {
      const result = await syncNotion();
      alert(`Successfully synced ${result.synced} notes from Notion`);
      await loadStatus();
    } catch (error) {
      console.error('Notion sync failed:', error);
      alert('Notion sync failed. Please check your configuration.');
    } finally {
      setSyncingNotion(false);
    }
  };

  const handleSyncGithub = async () => {
    setSyncingGithub(true);
    try {
      const result = await syncGithub();
      alert(`Successfully synced ${result.synced} notes from GitHub`);
      await loadStatus();
    } catch (error) {
      console.error('GitHub sync failed:', error);
      alert('GitHub sync failed. Please check your configuration.');
    } finally {
      setSyncingGithub(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-dark-400">Loading integrations...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dark-50 mb-2">Integrations</h1>
        <p className="text-dark-400">
          Connect your favorite tools to sync your knowledge
        </p>
      </div>

      {/* Integration Cards */}
      <div className="space-y-6 max-w-4xl">
        {/* Notion Integration */}
        <div className="glass border border-dark-700 rounded-xl p-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-dark-50">Notion</h2>
                <p className="text-sm text-dark-400">Sync notes from your Notion workspace</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {status?.notion.connected ? (
                <div className="flex items-center gap-2 text-green-400 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  Connected
                </div>
              ) : (
                <div className="flex items-center gap-2 text-dark-500 text-sm">
                  <XCircle className="w-4 h-4" />
                  Not Connected
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">
                API Key
              </label>
              <input
                type="password"
                value={notionApiKey}
                onChange={(e) => setNotionApiKey(e.target.value)}
                placeholder="secret_xxxxxxxxxxxxxx"
                className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-2 text-dark-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">
                Database ID
              </label>
              <input
                type="text"
                value={notionDatabaseId}
                onChange={(e) => setNotionDatabaseId(e.target.value)}
                placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-2 text-dark-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            {status?.notion.lastSync && (
              <p className="text-sm text-dark-400">
                Last synced: {formatDistanceToNow(new Date(status.notion.lastSync), { addSuffix: true })}
              </p>
            )}

            <button
              onClick={handleSyncNotion}
              disabled={syncingNotion}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:bg-dark-700 disabled:text-dark-500 text-white font-medium px-4 py-2 rounded-lg transition-colors"
            >
              {syncingNotion ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Sync Now
                </>
              )}
            </button>
          </div>
        </div>

        {/* GitHub Integration */}
        <div className="glass border border-dark-700 rounded-xl p-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
                <Github className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-dark-50">GitHub</h2>
                <p className="text-sm text-dark-400">Import markdown files from repositories</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {status?.github.connected ? (
                <div className="flex items-center gap-2 text-green-400 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  Connected
                </div>
              ) : (
                <div className="flex items-center gap-2 text-dark-500 text-sm">
                  <XCircle className="w-4 h-4" />
                  Not Connected
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">
                Repository URL
              </label>
              <input
                type="text"
                value={githubRepoUrl}
                onChange={(e) => setGithubRepoUrl(e.target.value)}
                placeholder="https://github.com/username/repo"
                className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-2 text-dark-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">
                Access Token
              </label>
              <input
                type="password"
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxxxxxx"
                className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-2 text-dark-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            {status?.github.lastSync && (
              <p className="text-sm text-dark-400">
                Last synced: {formatDistanceToNow(new Date(status.github.lastSync), { addSuffix: true })}
              </p>
            )}

            <button
              onClick={handleSyncGithub}
              disabled={syncingGithub}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:bg-dark-700 disabled:text-dark-500 text-white font-medium px-4 py-2 rounded-lg transition-colors"
            >
              {syncingGithub ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Sync Now
                </>
              )}
            </button>
          </div>
        </div>

        {/* WeChat Integration */}
        <div className="glass border border-dark-700 rounded-xl p-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center">
                <MessageCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-dark-50">WeChat / QQ</h2>
                <p className="text-sm text-dark-400">Push notes to WeChat or QQ bot</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {status?.wechat.connected ? (
                <div className="flex items-center gap-2 text-green-400 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  Connected
                </div>
              ) : (
                <div className="flex items-center gap-2 text-dark-500 text-sm">
                  <XCircle className="w-4 h-4" />
                  Not Connected
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-2">
                Bot Webhook URL
              </label>
              <input
                type="text"
                value={wechatWebhook}
                onChange={(e) => setWechatWebhook(e.target.value)}
                placeholder="https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=..."
                className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-2 text-dark-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            {status?.wechat.lastSync && (
              <p className="text-sm text-dark-400">
                Last pushed: {formatDistanceToNow(new Date(status.wechat.lastSync), { addSuffix: true })}
              </p>
            )}

            <div className="bg-dark-800/50 border border-dark-700 rounded-lg p-4">
              <p className="text-sm text-dark-300">
                <strong>Note:</strong> WeChat integration is for pushing notes to your bot.
                Use the push button on individual notes to send them.
              </p>
            </div>

            <button
              className="flex items-center gap-2 bg-dark-700 text-dark-400 font-medium px-4 py-2 rounded-lg cursor-not-allowed"
              disabled
            >
              Configure Only
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
